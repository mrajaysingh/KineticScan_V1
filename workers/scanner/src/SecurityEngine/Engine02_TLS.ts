import { BaseEngine, EngineContext } from './BaseEngine';
import { EngineResult } from '@skyber/shared';
import { scanTls } from '@skyber/scanner-core';
import { evaluateTls } from '@skyber/security-rules';

// ENG-02: TLS/SSL PROTOCOL
// Runs concurrently with ENG-01 and ENG-03.
// Reads from ctx.url directly — does NOT depend on ENG-01 output.
// If target is HTTP-only, skips with NO_HTTPS reason.

export class Engine02_TLS extends BaseEngine {
  readonly engineCode = 'ENG-02' as const;
  readonly timeoutMs = 20_000;

  protected async run(ctx: EngineContext): Promise<EngineResult> {
    const { url, logger } = ctx;
    let findingCount = 0;

    // ── HTTPS check ────────────────────────────────────────────────────────────
    if (!url.startsWith('https://')) {
      await logger.log('ENG-02', 'INFO', 'TLS_SKIPPED', 
        'Target does not expose HTTPS — TLS analysis skipped',
        { reason: 'NO_HTTPS' }
      );
      return this.skip('NO_HTTPS');
    }

    await logger.log('ENG-02', 'INFO', 'TLS_HANDSHAKE_START', 'Initiating TLS handshake');

    const tlsResult = await scanTls(url);

    // ── Log real TLS data (structured, no raw cert payload) ────────────────────
    const certExpiresAt = tlsResult.certificate?.valid_to
      ? new Date(tlsResult.certificate.valid_to)
      : null;
    const certExpiresInDays = certExpiresAt
      ? Math.floor((certExpiresAt.getTime() - Date.now()) / 86_400_000)
      : null;

    await logger.log('ENG-02', tlsResult.authorized ? 'OK' : 'WARN', 'TLS_HANDSHAKE_COMPLETE',
      tlsResult.authorized ? 'TLS certificate valid and trusted' : 'TLS certificate issue detected',
      {
        protocol: tlsResult.protocol,
        cipherSuite: tlsResult.cipher?.name,
        certExpiresInDays,
        issuer: tlsResult.certificate?.issuer?.O ?? null,
        authorized: tlsResult.authorized,
      }
    );

    if (certExpiresInDays !== null) {
      const level = certExpiresInDays < 14 ? 'WARN' : certExpiresInDays < 30 ? 'WARN' : 'INFO';
      await logger.log('ENG-02', level, 'CERT_EXPIRY_CHECKED',
        certExpiresInDays < 14
          ? 'Certificate expiry imminent'
          : certExpiresInDays < 30
            ? 'Certificate expiring soon'
            : 'Certificate validity confirmed',
        { certExpiresInDays }
      );
    }

    // ── Evaluate and persist findings ──────────────────────────────────────────
    const tlsFindings = evaluateTls(tlsResult);
    for (const finding of tlsFindings) {
      await logger.persistFinding('ENG-02', finding, url, finding.rule_id);
      findingCount++;
    }

    // ── Store artifact (no raw cert data) ──────────────────────────────────────
    await logger.storeArtifact('ENG-02', 'TLS_RESULT', {
      protocol: tlsResult.protocol,
      cipherSuite: tlsResult.cipher?.name,
      certExpiresInDays,
      authorized: tlsResult.authorized,
      valid: tlsResult.valid,
    });

    return { status: 'COMPLETED', findingCount };
  }
}
