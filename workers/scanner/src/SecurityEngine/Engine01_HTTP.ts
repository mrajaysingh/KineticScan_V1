import { BaseEngine, EngineContext } from './BaseEngine';
import { EngineResult } from '@skyber/shared';
import { safeFetch, HttpResponse } from '@skyber/scanner-core';
import { evaluateSecurityHeaders, evaluateCookies } from '@skyber/security-rules';

// ENG-01: HTTP ANALYSIS
// Fetches HTTP headers and cookies, evaluates security posture.
// Provides the shared HttpResponse artifact to ENG-04 and ENG-05.

export class Engine01_HTTP extends BaseEngine {
  readonly engineCode = 'ENG-01' as const;
  readonly timeoutMs = 15_000;

  protected async run(ctx: EngineContext): Promise<EngineResult & { httpResponse?: HttpResponse }> {
    const { url, domain, logger, signal } = ctx;
    let findingCount = 0;

    await logger.log('ENG-01', 'INFO', 'HTTP_FETCH_START', 'Initiating HTTP request to target');

    const httpResponse = await safeFetch(url);

    await logger.log('ENG-01', 'OK', 'HTTP_FETCH_COMPLETE', 'HTTP response received', {
      statusCode: httpResponse.statusCode,
      redirectCount: httpResponse.redirects.length,
      hasBody: httpResponse.body.length > 0,
    });

    // ── Security Header Evaluation ────────────────────────────────────────────
    await logger.log('ENG-01', 'INFO', 'HEADERS_ANALYSIS_START', 'Analyzing HTTP security headers');

    const SECURITY_HEADERS = [
      'content-security-policy',
      'strict-transport-security',
      'x-frame-options',
      'x-content-type-options',
      'referrer-policy',
      'permissions-policy',
      'x-xss-protection',
    ];

    for (const headerName of SECURITY_HEADERS) {
      const present = !!httpResponse.headers[headerName];
      await logger.log('ENG-01', present ? 'OK' : 'WARN', 'HEADER_CHECKED', 
        present ? `Security header present` : `Security header missing`,
        { headerName, present }
      );
    }

    const headerFindings = evaluateSecurityHeaders(httpResponse);
    for (const finding of headerFindings) {
      await logger.persistFinding('ENG-01', finding, url, finding.rule_id);
      findingCount++;
    }

    // ── Cookie Evaluation ─────────────────────────────────────────────────────
    const cookieCount = httpResponse.cookies.length;
    await logger.log('ENG-01', 'INFO', 'COOKIES_ANALYSIS_START', 
      `Analyzing cookie security flags`,
      { cookieCount }
    );

    const cookieFindings = evaluateCookies(httpResponse);
    for (const finding of cookieFindings) {
      await logger.persistFinding('ENG-01', finding, url, finding.rule_id);
      findingCount++;
    }

    // ── Store sanitized HTTP artifact (no body — too large) ───────────────────
    const sanitizedHeaders: Record<string, string> = {};
    for (const [k, v] of Object.entries(httpResponse.headers)) {
      if (typeof v === 'string') sanitizedHeaders[k] = v;
    }

    await logger.storeArtifact('ENG-01', 'HTTP_RESPONSE', {
      url: httpResponse.url,
      statusCode: httpResponse.statusCode,
      headers: sanitizedHeaders,
      cookieCount,
      redirects: httpResponse.redirects,
    });

    return {
      status: 'COMPLETED',
      findingCount,
      artifact: httpResponse, // Passed in-memory to ENG-04 and ENG-05
    };
  }

  // ── Active Mode: CORS Abuse + HTTP Verb Tampering + Open Redirect ─────────
  protected async runActive(ctx: EngineContext): Promise<EngineResult> {
    const { url, logger } = ctx;
    let findingCount = 0;

    // First run passive checks
    const passiveResult = await this.run(ctx) as any;
    findingCount += passiveResult.findingCount;

    // ── CORS Abuse Test ───────────────────────────────────────────────────────
    await logger.log('ENG-01', 'INFO', 'CORS_PROBE_START', 'Testing CORS policy with evil origin');
    try {
      const corsRes = await fetch(url, {
        headers: {
          'Origin': 'https://evil.attacker.com',
          'User-Agent': 'Mozilla/5.0 (Security-Audit)',
        },
        signal: AbortSignal.timeout(8_000),
      });
      const acao = corsRes.headers.get('access-control-allow-origin');
      const acac = corsRes.headers.get('access-control-allow-credentials');

      if (acao === '*' || acao === 'https://evil.attacker.com') {
        const isCritical = acao === 'https://evil.attacker.com' && acac === 'true';
        await logger.log('ENG-01', 'WARN', 'CORS_MISCONFIGURED',
          `CORS misconfiguration: ACAO=${acao}, ACAC=${acac}`, { acao, acac }
        );
        await logger.persistFinding('ENG-01', {
          id: 'CORS-ORIGIN-REFLECTED',
          rule_id: 'CORS-MISCONFIGURED', rule_version: 1, category: 'headers',
          title: isCritical ? 'Critical CORS Misconfiguration — Credentials Reflected' : 'CORS Wildcard Origin Allowed',
          severity: isCritical ? 'CRITICAL' : 'HIGH',
          description: `Server reflects the attacker-controlled Origin header in Access-Control-Allow-Origin${isCritical ? ' AND allows credentials' : ''}.`,
          impact: isCritical
            ? 'An attacker can make cross-origin requests with victim cookies, leading to full account takeover.'
            : 'Sensitive API endpoints may be readable from any third-party website in the victim\'s browser.',
          recommendation: 'Implement an explicit whitelist of trusted origins. Never use wildcard with credentials.',
          references: ['https://portswigger.net/web-security/cors'],
          confidence: 'HIGH',
          proof: `Origin: https://evil.attacker.com → ACAO: ${acao}, ACAC: ${acac}`,
        }, url, 'CORS-MISCONFIGURED');
        findingCount++;
      } else {
        await logger.log('ENG-01', 'OK', 'CORS_SECURE', 'CORS policy does not reflect arbitrary origins');
      }
    } catch (_) {}

    // ── HTTP Verb Tampering ───────────────────────────────────────────────────
    await logger.log('ENG-01', 'INFO', 'VERB_PROBE_START', 'Testing HTTP verb tampering (TRACE, PUT, DELETE)');
    const dangerousVerbs = ['TRACE', 'PUT', 'DELETE', 'OPTIONS'];
    for (const verb of dangerousVerbs) {
      try {
        const verbRes = await fetch(url, {
          method: verb,
          headers: { 'User-Agent': 'Mozilla/5.0 (Security-Audit)', 'Max-Forwards': '0' },
          signal: AbortSignal.timeout(5_000),
        });
        if (verb === 'TRACE' && verbRes.status === 200) {
          const body = await verbRes.text();
          if (body.toLowerCase().startsWith('trace')) {
            await logger.persistFinding('ENG-01', {
              id: 'HTTP-TRACE-ENABLED',
              rule_id: 'HTTP-VERB-TRACE', rule_version: 1, category: 'configuration',
              title: 'HTTP TRACE Method Enabled (XST Risk)',
              severity: 'MEDIUM',
              description: 'The server accepts TRACE requests, enabling Cross-Site Tracing (XST) which can bypass HttpOnly cookie protections.',
              impact: 'Combined with XSS, TRACE can expose HttpOnly session cookies to JavaScript.',
              recommendation: 'Disable TRACE method in your web server configuration.',
              references: ['https://owasp.org/www-community/attacks/Cross_Site_Tracing'],
              confidence: 'HIGH',
              proof: `HTTP TRACE → 200 OK with reflected request body`,
            }, url, 'HTTP-VERB-TRACE');
            findingCount++;
          }
        } else if ((verb === 'PUT' || verb === 'DELETE') && verbRes.status !== 405 && verbRes.status !== 403 && verbRes.status !== 501) {
          await logger.log('ENG-01', 'WARN', 'DANGEROUS_VERB_ALLOWED',
            `Dangerous HTTP verb allowed: ${verb} → HTTP ${verbRes.status}`, { verb, status: verbRes.status }
          );
        }
      } catch (_) {}
    }

    // ── Open Redirect Test ────────────────────────────────────────────────────
    await logger.log('ENG-01', 'INFO', 'REDIRECT_PROBE_START', 'Testing for open redirect vulnerability');
    const redirectParams = ['next', 'url', 'redirect', 'return', 'goto', 'dest', 'destination', 'forward'];
    for (const param of redirectParams) {
      try {
        const redirUrl = new URL(url);
        redirUrl.searchParams.set(param, 'https://evil.attacker.com');
        const res = await fetch(redirUrl.href, {
          redirect: 'manual',
          signal: AbortSignal.timeout(5_000),
          headers: { 'User-Agent': 'Mozilla/5.0 (Security-Audit)' },
        });
        const loc = res.headers.get('location') || '';
        if ((res.status === 301 || res.status === 302 || res.status === 303) && loc.includes('evil.attacker.com')) {
          await logger.persistFinding('ENG-01', {
            id: `OPEN-REDIRECT-${param.toUpperCase()}`,
            rule_id: 'OPEN-REDIRECT', rule_version: 1, category: 'redirect',
            title: `Open Redirect — ?${param}= parameter`,
            severity: 'HIGH',
            description: `The '${param}' parameter redirects users to an attacker-controlled URL without validation.`,
            impact: 'Can be used in phishing attacks. Users clicking a legitimate-looking link get redirected to a malicious site.',
            recommendation: 'Validate redirect URLs against an explicit whitelist. Reject external destinations.',
            references: ['https://owasp.org/www-community/attacks/Unvalidated_Redirects_and_Forwards_Cheat_Sheet'],
            confidence: 'HIGH',
            proof: `GET ?${param}=https://evil.attacker.com → HTTP ${res.status} Location: ${loc}`,
          }, url, 'OPEN-REDIRECT');
          findingCount++;
          break;
        }
      } catch (_) {}
    }

    return { status: 'COMPLETED', findingCount, artifact: passiveResult.artifact };
  }
}
