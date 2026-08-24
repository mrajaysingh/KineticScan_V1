import { BaseEngine, EngineContext } from './BaseEngine';
import { EngineResult } from '@skyber/shared';

// ENG-08: DIRECTORY & ENDPOINT RECON - ACTIVE MODE ONLY
// Probes common sensitive paths. Reports confirmed exposures.

const SENSITIVE_PATHS = [
  "/.env",
  "/.env.local",
  "/.env.production",
  "/.env.backup",
  "/config.json",
  "/config.yaml",
  "/settings.json",
  "/credentials.json",
  "/.git/HEAD",
  "/.git/config",
  "/.svn/entries",
  "/admin",
  "/admin/",
  "/admin/login",
  "/admin/dashboard",
  "/administrator",
  "/administrator/login",
  "/wp-admin",
  "/wp-login.php",
  "/wp-config.php",
  "/phpmyadmin",
  "/pma/",
  "/phpMyAdmin/",
  "/cpanel",
  "/webmail",
  "/api",
  "/api/v1",
  "/api/v2",
  "/api/users",
  "/api/admin",
  "/api/config",
  "/api/debug",
  "/graphql",
  "/graphiql",
  "/backup.zip",
  "/backup.sql",
  "/db.sql",
  "/dump.sql",
  "/phpinfo.php",
  "/info.php",
  "/test.php",
  "/debug.php",
  "/server-status",
  "/server-info",
  "/xmlrpc.php",
  "/wp-json/wp/v2/users",
  "/logs/",
  "/error.log",
  "/access.log",
  "/debug.log",
  "/actuator",
  "/actuator/health",
  "/actuator/env",
  "/metrics",
  "/health",
  "/status",
  "/robots.txt",
  "/sitemap.xml",
  "/.well-known/security.txt",
  "/login",
  "/signin",
  "/register"
];

export class Engine08_DirRecon extends BaseEngine {
  readonly engineCode = 'ENG-08' as const;
  readonly timeoutMs = 45_000;

  protected async run(ctx: EngineContext): Promise<EngineResult> {
    await ctx.logger.log('ENG-08', 'INFO', 'DIR_PASSIVE_SKIP',
      'Dir Recon only runs in Beast Mode - skipping in passive scan'
    );
    return this.skip('NOT_APPLICABLE');
  }

  protected async runActive(ctx: EngineContext): Promise<EngineResult> {
    const { url, domain, logger, signal } = ctx;
    let findingCount = 0;
    const base = new URL(url).origin;

    await logger.log('ENG-08', 'INFO', 'DIR_START',
      'Directory recon on ' + domain + ' - probing ' + SENSITIVE_PATHS.length + ' paths'
    );

    const BATCH_SIZE = 10;
    const confirmed: string[] = [];
    const forbidden: string[] = [];

    for (let i = 0; i < SENSITIVE_PATHS.length; i += BATCH_SIZE) {
      if (signal.aborted) break;
      const batch = SENSITIVE_PATHS.slice(i, i + BATCH_SIZE);
      const results = await Promise.allSettled(
        batch.map(async (p) => {
          try {
            const res = await fetch(base + p, {
              method: 'GET',
              signal: AbortSignal.timeout(5_000),
              redirect: 'manual',
              headers: { 'User-Agent': 'Mozilla/5.0 (Security-Audit)' },
            });
            return { path: p, status: res.status };
          } catch { return null; }
        })
      );

      for (const result of results) {
        if (result.status !== 'fulfilled' || !result.value) continue;
        const { path, status } = result.value;
        if (status === 200) {
          confirmed.push(path);
          await logger.log('ENG-08', 'WARN', 'DIR_EXPOSED', 'EXPOSED: ' + path + ' (HTTP ' + status + ')', { path, status });
          const isCritical = path.includes('.env') || path.includes('credentials') || path.includes('.git') || path.includes('.aws') || path.includes('id_rsa');
          const severity = isCritical ? 'CRITICAL' : (path.includes('admin') || path.includes('backup') || path.includes('.sql') ? 'HIGH' : 'MEDIUM');
          await logger.persistFinding('ENG-08', {
            id: 'DIR-EXPOSED-' + path.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase().slice(0, 40),
            rule_id: 'DIR-EXPOSED', rule_version: 1, category: 'exposure',
            title: 'Sensitive Path Exposed: ' + path,
            severity,
            description: 'The path ' + path + ' is publicly accessible (HTTP 200 OK).',
            impact: 'Sensitive internal resource publicly accessible to any internet user.',
            recommendation: 'Restrict access via server config. Remove or relocate files outside webroot.',
            references: ['https://owasp.org/www-project-web-security-testing-guide/'],
            confidence: 'HIGH',
            proof: 'GET ' + base + path + ' HTTP 200 OK',
          }, url, 'DIR-EXPOSED');
          findingCount++;
        } else if (status === 403) {
          forbidden.push(path);
          await logger.log('ENG-08', 'INFO', 'DIR_FORBIDDEN', 'EXISTS but FORBIDDEN: ' + path + ' (HTTP 403)', { path, status });
        }
      }
      if (!signal.aborted) await new Promise(r => setTimeout(r, 200));
    }

    if (forbidden.length > 0 && findingCount === 0) {
      await logger.persistFinding('ENG-08', {
        id: 'DIR-FORBIDDEN-PATHS',
        rule_id: 'DIR-FORBIDDEN', rule_version: 1, category: 'exposure',
        title: forbidden.length + ' Sensitive Path(s) Confirmed (HTTP 403)',
        severity: 'LOW',
        description: forbidden.length + ' paths returned HTTP 403, confirming their existence.',
        impact: 'Knowledge of hidden paths assists focused bypass attempts.',
        recommendation: 'Return 404 for unauthorized paths to avoid leaking directory structure.',
        references: ['https://owasp.org/www-project-web-security-testing-guide/'],
        confidence: 'HIGH',
        proof: 'Forbidden: ' + forbidden.slice(0, 5).join(', '),
      }, url, 'DIR-FORBIDDEN');
      findingCount++;
    }

    await logger.log('ENG-08', findingCount > 0 ? 'WARN' : 'OK', 'DIR_COMPLETE',
      'Dir recon: ' + confirmed.length + ' exposed, ' + forbidden.length + ' forbidden',
      { exposed: confirmed, forbidden }
    );
    return { status: 'COMPLETED', findingCount };
  }
}