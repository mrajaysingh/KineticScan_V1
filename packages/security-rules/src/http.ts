import { Finding } from '@skyber/shared';
import { HttpResponse } from '@skyber/scanner-core';

export function evaluateSecurityHeaders(res: HttpResponse): Finding[] {
  const findings: Finding[] = [];
  const headers = res.headers;

  // HSTS
  if (!headers['strict-transport-security']) {
    findings.push({
      id: 'HDR-HSTS-MISSING',
      rule_id: 'HDR-HSTS-MISSING',
      rule_version: 1,
      category: 'headers',
      title: 'Missing Strict-Transport-Security (HSTS)',
      severity: 'HIGH',
      description: 'The Strict-Transport-Security header is missing.',
      impact: 'Browsers will not be forced to connect over HTTPS, leaving users vulnerable to downgrade attacks.',
      recommendation: 'Implement HSTS with a long max-age and includeSubDomains if appropriate.',
      references: ['https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security'],
      confidence: 'HIGH'
    });
  }

  // Content-Security-Policy
  if (!headers['content-security-policy']) {
    findings.push({
      id: 'HDR-CSP-MISSING',
      rule_id: 'HDR-CSP-MISSING',
      rule_version: 1,
      category: 'headers',
      title: 'Missing Content-Security-Policy',
      severity: 'MEDIUM',
      description: 'The Content-Security-Policy header was not present.',
      impact: 'The absence of CSP removes an important browser-side mitigation against certain classes of injection attacks (like XSS).',
      recommendation: 'Implement a restrictive CSP appropriate to the application.',
      references: ['https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy'],
      confidence: 'HIGH'
    });
  }

  // X-Frame-Options
  if (!headers['x-frame-options'] && !headers['content-security-policy']?.toString().includes('frame-ancestors')) {
    findings.push({
      id: 'HDR-XFO-MISSING',
      rule_id: 'HDR-XFO-MISSING',
      rule_version: 1,
      category: 'headers',
      title: 'Missing X-Frame-Options or frame-ancestors',
      severity: 'MEDIUM',
      description: 'Neither X-Frame-Options nor CSP frame-ancestors was found.',
      impact: 'The site can be embedded in an iframe on a third-party site, potentially enabling clickjacking attacks.',
      recommendation: 'Implement X-Frame-Options: DENY or SAMEORIGIN, or CSP frame-ancestors.',
      references: ['https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options'],
      confidence: 'HIGH'
    });
  }

  // X-Content-Type-Options
  if (headers['x-content-type-options'] !== 'nosniff') {
    findings.push({
      id: 'HDR-XCTO-MISSING',
      rule_id: 'HDR-XCTO-MISSING',
      rule_version: 1,
      category: 'headers',
      title: 'Missing X-Content-Type-Options',
      severity: 'LOW',
      description: 'The X-Content-Type-Options header is missing or not set to nosniff.',
      impact: 'Browsers may perform MIME-type sniffing, which can lead to XSS if user content is served.',
      recommendation: 'Set X-Content-Type-Options to nosniff.',
      references: ['https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options'],
      confidence: 'HIGH'
    });
  }

  return findings;
}

export function evaluateCookies(res: HttpResponse): Finding[] {
  const findings: Finding[] = [];
  
  for (const cookie of res.cookies) {
    if (!cookie.secure && res.url.startsWith('https')) {
      findings.push({
        id: `CK-SECURE-${cookie.name}`,
        rule_id: 'CK-SECURE',
      rule_version: 1,
        category: 'cookies',
        title: `Cookie missing Secure flag: ${cookie.name}`,
        severity: 'MEDIUM',
        description: `The cookie ${cookie.name} is missing the Secure attribute.`,
        impact: 'The cookie could be transmitted in plaintext over an unencrypted HTTP connection.',
        recommendation: 'Add the Secure attribute to sensitive cookies.',
        references: ['https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie'],
        confidence: 'HIGH'
      });
    }

    if (!cookie.httpOnly) {
      findings.push({
        id: `CK-HTTPONLY-${cookie.name}`,
        rule_id: 'CK-HTTPONLY',
      rule_version: 1,
        category: 'cookies',
        title: `Cookie missing HttpOnly flag: ${cookie.name}`,
        severity: 'LOW',
        description: `The cookie ${cookie.name} is missing the HttpOnly attribute.`,
        impact: 'The cookie can be accessed by client-side JavaScript, increasing the impact of XSS vulnerabilities.',
        recommendation: 'Add the HttpOnly attribute to session or sensitive cookies.',
        references: ['https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie'],
        confidence: 'HIGH'
      });
    }

    if (!cookie.sameSite || cookie.sameSite.toLowerCase() === 'none') {
       if (cookie.sameSite?.toLowerCase() === 'none' && !cookie.secure) {
         findings.push({
            id: `CK-SAMESITE-NONE-INSECURE-${cookie.name}`,
            rule_id: 'CK-SAMESITE-NONE-INSECURE',
      rule_version: 1,
            category: 'cookies',
            title: `SameSite=None cookie without Secure flag: ${cookie.name}`,
            severity: 'HIGH',
            description: `The cookie ${cookie.name} specifies SameSite=None but is missing the Secure attribute.`,
            impact: 'Modern browsers will reject this cookie entirely.',
            recommendation: 'Add the Secure flag when using SameSite=None.',
            references: ['https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie/SameSite'],
            confidence: 'HIGH'
          });
       }
    }
  }

  return findings;
}
