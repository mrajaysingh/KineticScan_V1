import { BaseEngine, EngineContext } from './BaseEngine';
import { EngineResult } from '@skyber/shared';

// ENG-07: SQL INJECTION FUZZER - ACTIVE MODE ONLY
// OWASP boolean-based, error-based, and time-based SQLi probes.

const SQLI_ERROR_SIGNATURES = [
  'you have an error in your sql syntax',
  'warning: mysql',
  'unclosed quotation mark',
  'quoted string not properly terminated',
  'ora-01756',
  'sqlite_error',
  'pg::syntaxerror',
  'microsoft oledb provider',
  'odbc sql server driver',
];

const TIME_BASED_PROBES = [
  { payload: "'; WAITFOR DELAY '0:0:5'--", db: 'MSSQL' },
  { payload: "'; SELECT SLEEP(5)--", db: 'MySQL' },
  { payload: "'; SELECT pg_sleep(5)--", db: 'PostgreSQL' },
];

export class Engine07_SQLInjection extends BaseEngine {
  readonly engineCode = 'ENG-07' as const;
  readonly timeoutMs = 30_000;

  protected async run(ctx: EngineContext): Promise<EngineResult> {
    await ctx.logger.log('ENG-07', 'INFO', 'SQLI_PASSIVE_SKIP',
      'SQLi Fuzzer only runs in Beast Mode - skipping in passive scan'
    );
    return this.skip('NOT_APPLICABLE');
  }

  protected async runActive(ctx: EngineContext): Promise<EngineResult> {
    const { url, domain, logger, signal } = ctx;
    let findingCount = 0;

    await logger.log('ENG-07', 'INFO', 'SQLI_START',
      'Starting SQL injection probe suite on ' + domain
    );

    const targetUrl = new URL(url);
    const params = Array.from(targetUrl.searchParams.keys());
    const fuzzParams = params.length > 0
      ? params
      : ['id', 'page', 'cat', 'user', 'search', 'q', 'item'];

    await logger.log('ENG-07', 'INFO', 'SQLI_PARAMS',
      'Fuzzing ' + fuzzParams.length + ' param(s): ' + fuzzParams.slice(0, 5).join(', '),
      { params: fuzzParams }
    );

    for (const param of fuzzParams.slice(0, 3)) {
      if (signal.aborted) break;
      try {
        const baseUrl = new URL(url);
        baseUrl.searchParams.set(param, '1');
        const baseRes = await fetch(baseUrl.href, { signal: AbortSignal.timeout(8_000), headers: { 'User-Agent': 'Mozilla/5.0 (Security-Audit)' } });
        const baseBody = await baseRes.text();

        const errUrl = new URL(url);
        errUrl.searchParams.set(param, "1'");
        const errRes = await fetch(errUrl.href, { signal: AbortSignal.timeout(8_000), headers: { 'User-Agent': 'Mozilla/5.0 (Security-Audit)' } });
        const errBody = (await errRes.text()).toLowerCase();
        const sig = SQLI_ERROR_SIGNATURES.find(s => errBody.includes(s));
        if (sig) {
          await logger.log('ENG-07', 'WARN', 'SQLI_ERROR_DETECTED', 'Error-based SQLi on param: ' + param, { sig });
          await logger.persistFinding('ENG-07', {
            id: 'SQLI-ERROR-' + param.toUpperCase(),
            rule_id: 'SQLI-ERROR-BASED', rule_version: 1, category: 'injection',
            title: 'SQL Injection (Error-Based) - ?' + param + '=',
            severity: 'CRITICAL',
            description: 'Parameter ' + param + ' reflects a raw SQL error when injected with a single quote.',
            impact: 'Full database read/write. Data exfiltration and privilege escalation possible.',
            recommendation: 'Use parameterized queries. Never concatenate user input into SQL.',
            references: ['https://owasp.org/www-community/attacks/SQL_Injection'],
            confidence: 'HIGH',
            proof: 'Payload: ?' + param + "=1' | SQL error signature: " + sig,
          }, url, 'SQLI-ERROR-BASED');
          findingCount++;
          continue;
        }

        const trueUrl = new URL(url); trueUrl.searchParams.set(param, '1 OR 1=1');
        const trueRes = await fetch(trueUrl.href, { signal: AbortSignal.timeout(8_000), headers: { 'User-Agent': 'Mozilla/5.0 (Security-Audit)' } });
        const trueBody = await trueRes.text();

        const falseUrl = new URL(url); falseUrl.searchParams.set(param, '1 OR 1=2');
        const falseRes = await fetch(falseUrl.href, { signal: AbortSignal.timeout(8_000), headers: { 'User-Agent': 'Mozilla/5.0 (Security-Audit)' } });
        const falseBody = await falseRes.text();

        const delta = Math.abs(trueBody.length - falseBody.length) / Math.max(baseBody.length, 1);
        if (delta > 0.15) {
          await logger.log('ENG-07', 'WARN', 'SQLI_BOOLEAN_DETECTED',
            'Boolean-blind SQLi on param ' + param + ' delta: ' + (delta * 100).toFixed(1) + '%',
            { param, delta }
          );
          await logger.persistFinding('ENG-07', {
            id: 'SQLI-BOOL-' + param.toUpperCase(),
            rule_id: 'SQLI-BOOLEAN-BASED', rule_version: 1, category: 'injection',
            title: 'SQL Injection (Boolean Blind) - ?' + param + '=',
            severity: 'CRITICAL',
            description: 'Param ' + param + ' yields different response sizes for TRUE vs FALSE conditions.',
            impact: 'All DB contents can be enumerated bit-by-bit without triggering SQL errors.',
            recommendation: 'Use parameterized queries. Apply strict input type validation.',
            references: ['https://owasp.org/www-community/attacks/Blind_SQL_Injection'],
            confidence: 'MEDIUM',
            proof: 'TRUE: ' + trueBody.length + 'B, FALSE: ' + falseBody.length + 'B, delta: ' + (delta * 100).toFixed(1) + '%',
          }, url, 'SQLI-BOOLEAN-BASED');
          findingCount++;
        }
      } catch (e: any) { if (e?.name === 'AbortError') break; }
    }

    const firstParam = fuzzParams[0];
    if (firstParam && !signal.aborted) {
      for (const probe of TIME_BASED_PROBES) {
        if (signal.aborted) break;
        try {
          const tUrl = new URL(url); tUrl.searchParams.set(firstParam, probe.payload);
          const t0 = Date.now();
          await fetch(tUrl.href, { signal: AbortSignal.timeout(12_000), headers: { 'User-Agent': 'Mozilla/5.0 (Security-Audit)' } });
          const elapsed = Date.now() - t0;
          if (elapsed >= 4800) {
            await logger.log('ENG-07', 'WARN', 'SQLI_TIME_DETECTED',
              'Time-based blind SQLi (' + probe.db + ') - ' + elapsed + 'ms delay', { elapsed, db: probe.db }
            );
            await logger.persistFinding('ENG-07', {
              id: 'SQLI-TIME-' + probe.db,
              rule_id: 'SQLI-TIME-BASED', rule_version: 1, category: 'injection',
              title: 'SQL Injection (Time-Based Blind) - ' + probe.db,
              severity: 'CRITICAL',
              description: probe.db + ' time-delay payload caused ' + elapsed + 'ms server delay.',
              impact: 'Full DB enumeration via timing. Confirms ' + probe.db + ' as backend platform.',
              recommendation: 'Use parameterized queries. Restrict DB user permissions.',
              references: ['https://owasp.org/www-community/attacks/Blind_SQL_Injection'],
              confidence: 'HIGH',
              proof: 'Payload: ' + probe.payload + ' | Response delay: ' + elapsed + 'ms',
            }, url, 'SQLI-TIME-BASED');
            findingCount++;
            break;
          }
        } catch (e: any) { if (e?.name === 'AbortError') break; }
      }
    }

    await logger.log('ENG-07', findingCount > 0 ? 'WARN' : 'OK', 'SQLI_COMPLETE',
      findingCount > 0 ? findingCount + ' SQLi point(s) confirmed' : 'No SQLi found',
      { findingCount }
    );
    return { status: 'COMPLETED', findingCount };
  }
}