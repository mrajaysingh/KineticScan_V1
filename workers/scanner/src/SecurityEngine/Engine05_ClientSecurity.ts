import * as cheerio from 'cheerio';
import * as crypto from 'crypto';
import { BaseEngine, EngineContext } from './BaseEngine';
import { EngineResult, SkipReason, Finding } from '@skyber/shared';
import { HttpResponse } from '@skyber/scanner-core';

// ─── Known CDN / Library URL patterns ─────────────────────────────────────────
// Used to fingerprint client-side libraries from script src URLs
const LIBRARY_PATTERNS: Array<{
  pattern: RegExp;
  name: string;
  category: string;
  versionGroup?: number;
}> = [
  { pattern: /jquery[-.]([\d.]+)(\.min)?\.js/i, name: 'jQuery', category: 'JavaScript Library', versionGroup: 1 },
  { pattern: /bootstrap[-.]([\d.]+)(\.min)?\.js/i, name: 'Bootstrap', category: 'UI Framework', versionGroup: 1 },
  { pattern: /react(?:-dom)?[-.]([\d.]+)(\.min)?\.js/i, name: 'React', category: 'JavaScript Framework', versionGroup: 1 },
  { pattern: /vue[-.]([\d.]+)(\.min)?\.js/i, name: 'Vue.js', category: 'JavaScript Framework', versionGroup: 1 },
  { pattern: /angular(\.min)?\.js/i, name: 'AngularJS', category: 'JavaScript Framework' },
  { pattern: /lodash[-.]([\d.]+)(\.min)?\.js/i, name: 'Lodash', category: 'JavaScript Library', versionGroup: 1 },
  { pattern: /moment[-.]([\d.]+)(\.min)?\.js/i, name: 'Moment.js', category: 'JavaScript Library', versionGroup: 1 },
];

// ─── Credential Patterns for Inline Script Scanning ───────────────────────────
// Classified by confidence. Only used on inline scripts, not fetched external bundles.
// We detect PATTERNS — never confirming a value is a real secret.
const CREDENTIAL_PATTERNS: Array<{
  pattern: RegExp;
  label: string;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
}> = [
  { pattern: /AKIA[0-9A-Z]{16}/g, label: 'AWS Access Key ID pattern', confidence: 'HIGH' },
  { pattern: /AIza[0-9A-Za-z\-_]{35}/g, label: 'Google API Key pattern', confidence: 'HIGH' },
  { pattern: /sk-[a-zA-Z0-9]{32,}/g, label: 'OpenAI API Key pattern', confidence: 'HIGH' },
  { pattern: /ghp_[A-Za-z0-9]{36}/g, label: 'GitHub Personal Access Token pattern', confidence: 'HIGH' },
  { pattern: /-----BEGIN (RSA |EC )?PRIVATE KEY-----/g, label: 'Private key block', confidence: 'HIGH' },
  { pattern: /(?:api[_-]?key|apikey|secret|token|password)\s*[=:]\s*['"][A-Za-z0-9+/]{20,}['"](?![\w])/gi, label: 'Potential credential assignment', confidence: 'MEDIUM' },
];

function maskCredential(value: string): string {
  if (value.length <= 8) return '****';
  return value.slice(0, 4) + '*'.repeat(Math.min(value.length - 8, 20)) + value.slice(-4);
}

// ENG-05: CLIENT SECURITY
// Runs concurrently with ENG-04 after ENG-01 completes.
// v1 scope: script URL library fingerprinting + inline script credential pattern detection.
// Does NOT fetch external bundles (no Puppeteer in v1).

export class Engine05_ClientSecurity extends BaseEngine {
  readonly engineCode = 'ENG-05' as const;
  readonly timeoutMs = 30_000;

  async executeWithResponse(ctx: EngineContext, httpResponse: HttpResponse): Promise<EngineResult> {
    (ctx as any)._httpResponse = httpResponse;
    return this.execute(ctx);
  }

  protected async run(ctx: EngineContext): Promise<EngineResult> {
    const { url, logger } = ctx;
    const httpResponse: HttpResponse = (ctx as any)._httpResponse;
    let findingCount = 0;

    if (!httpResponse) {
      return { status: 'SKIPPED', skipReason: 'DEPENDENCY_FAILED' as SkipReason, findingCount: 0 };
    }

    const $ = cheerio.load(httpResponse.body);

    // ── External Script Inventory ──────────────────────────────────────────────
    const scriptSrcs: string[] = [];
    $('script[src]').each((_, el) => {
      const src = $(el).attr('src') || '';
      if (src) scriptSrcs.push(src);
    });

    const inlineScripts: string[] = [];
    $('script:not([src])').each((_, el) => {
      const content = $(el).html() || '';
      if (content.trim()) inlineScripts.push(content);
    });

    await logger.log('ENG-05', 'INFO', 'CLIENT_INVENTORY_COMPLETE',
      'Client-side script inventory complete',
      { externalScriptCount: scriptSrcs.length, inlineScriptCount: inlineScripts.length }
    );

    // ── Library Detection from Script URLs ─────────────────────────────────────
    const detectedLibraries: Array<{ name: string; version?: string; src: string }> = [];

    for (const src of scriptSrcs) {
      for (const lib of LIBRARY_PATTERNS) {
        const match = src.match(lib.pattern);
        if (match) {
          const version = lib.versionGroup ? match[lib.versionGroup] : undefined;
          detectedLibraries.push({ name: lib.name, version, src });

          await logger.log('ENG-05', 'INFO', 'CLIENT_LIBRARY_DETECTED',
            'Client-side library identified from script URL',
            { name: lib.name, category: lib.category, version: version ?? null }
          );
          break;
        }
      }
    }

    // ── Inline Script Credential Scan ─────────────────────────────────────────
    for (const inlineScript of inlineScripts) {
      for (const credPattern of CREDENTIAL_PATTERNS) {
        const matches = inlineScript.match(credPattern.pattern);
        if (matches) {
          for (const rawMatch of matches) {
            const maskedValue = maskCredential(rawMatch);

            await logger.log('ENG-05', 'WARN', 'POTENTIAL_CREDENTIAL_DETECTED',
              'Potential credential pattern detected in inline script',
              {
                label: credPattern.label,
                confidence: credPattern.confidence,
                maskedValue,
                // No line numbers — we're scanning raw innerHTML, not source files
              }
            );

            // Persist as a finding with masked evidence
            const finding: Finding = {
              id: `CLIENT-CREDENTIAL-${credPattern.label.replace(/\s+/g, '-').toUpperCase()}`,
              rule_id: `CLIENT-CREDENTIAL-${credPattern.label.replace(/\s+/g, '-').toUpperCase()}`,
              rule_version: 1,
              category: 'Client-Side Security',
              title: `${credPattern.label} found in inline script`,
              severity: credPattern.confidence === 'HIGH' ? 'HIGH' : 'MEDIUM',
              description: `A pattern matching ${credPattern.label} was detected in an inline script tag on the page. This indicates a potential credential exposure in client-facing code.`,
              impact: 'Exposed credentials in client-side code can be harvested by any visitor and used to access protected APIs or services.',
              recommendation: 'Audit all inline scripts for hardcoded credentials. Move secrets to environment variables and server-side configuration. Rotate any potentially exposed credentials immediately.',
              references: ['https://owasp.org/www-community/vulnerabilities/Hardcoded_Password'],
              confidence: credPattern.confidence,
            };

            // Use hash of masked value as evidence to keep idempotency
            const evidenceHash = crypto.createHash('sha256').update(rawMatch).digest('hex').slice(0, 16);
            await logger.persistFinding('ENG-05', finding, url, evidenceHash, {
              label: credPattern.label,
              maskedValue,
              confidence: credPattern.confidence,
              note: 'Raw value not stored. Rotate immediately if confirmed.',
            });
            findingCount++;
          }
        }
      }
    }

    if (findingCount === 0 && inlineScripts.length > 0) {
      await logger.log('ENG-05', 'OK', 'CLIENT_NO_CREDENTIALS',
        'No credential patterns detected in inline scripts',
        { inlineScriptsScanned: inlineScripts.length }
      );
    }

    // ── Store artifact ─────────────────────────────────────────────────────────
    await logger.storeArtifact('ENG-05', 'CLIENT_SCRIPT_RESULT', {
      externalScriptCount: scriptSrcs.length,
      inlineScriptCount: inlineScripts.length,
      detectedLibraries: detectedLibraries.map(l => ({ name: l.name, version: l.version ?? null })),
      note: 'v1: inline scripts + script URL fingerprinting only. No external bundle fetching.',
    });

    return { status: 'COMPLETED', findingCount };
  }
}
