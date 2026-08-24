import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { PrismaClient } from '@skyber/database';
import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.resolve(__dirname, '../../../../apps/web/.env') }); // For dist/index.js
dotenv.config({ path: path.resolve(__dirname, '../../../apps/web/.env') }); // For ts-node src/index.ts
import { ENGINE_CODES, EngineCode } from '@skyber/shared';
import * as dns from 'dns/promises';

import { ScanLogger, SCANNER_VERSION, RULESET_VERSION } from './ScanLogger';
import { ScanMode } from './SecurityEngine/BaseEngine';
import { Engine01_HTTP } from './SecurityEngine/Engine01_HTTP';
import { Engine02_TLS } from './SecurityEngine/Engine02_TLS';
import { Engine03_DNS } from './SecurityEngine/Engine03_DNS';
import { Engine04_TechFingerprint } from './SecurityEngine/Engine04_TechFingerprint';
import { Engine05_ClientSecurity } from './SecurityEngine/Engine05_ClientSecurity';
import { Engine06_VulnIntel } from './SecurityEngine/Engine06_VulnIntel';
import { Engine07_SQLInjection } from './SecurityEngine/Engine07_SQLInjection';
import { Engine08_DirRecon } from './SecurityEngine/Engine08_DirRecon';
import { runRiskEngine } from './RiskEngine';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
const prisma = new PrismaClient();
const QUEUE_NAME = 'SCANNER_QUEUE';

// ─── Crash Recovery ──────────────────────────────────────────────────────────
// On startup, mark any scans that were running before the crash as FAILED.
async function recoverStalledScans(): Promise<void> {
  const staledThreshold = new Date(Date.now() - 30_000); // 30 seconds ago

  const stalledScans = await prisma.scan.findMany({
    where: {
      status: { in: ['RUNNING', 'INITIALIZING', 'AGGREGATING'] },
      updated_at: { lt: staledThreshold },
    },
    select: { id: true },
  });

  for (const scan of stalledScans) {
    console.warn(`[Recovery] Marking stalled scan ${scan.id} as FAILED`);
    await prisma.scan.update({
      where: { id: scan.id },
      data: { status: 'FAILED', completed_at: new Date() },
    });
    // Mark any RUNNING engines as FAILED with WORKER_CRASH
    await (prisma as any).scanEngineStatus.updateMany({
      where: { scan_id: scan.id, status: 'RUNNING' },
      data: { status: 'FAILED', error_code: 'WORKER_CRASH', completed_at: new Date() },
    });
  }
}

// ─── Main Scan Job Handler ────────────────────────────────────────────────────
interface ScanJobData {
  scanId: string;
  url: string;
  mode?: string; // 'PASSIVE' | 'ACTIVE'
}

async function handleScanJob(job: Job<ScanJobData>): Promise<void> {
  const { scanId, url } = job.data;
  const mode: ScanMode = job.data.mode === 'ACTIVE' ? 'ACTIVE' : 'PASSIVE';
  const parsedUrl = new URL(url);
  const domain = parsedUrl.hostname;

  const logger = new ScanLogger(scanId, prisma, connection);

  // ── Global abort controller (120s budget + cancellation) ────────────────────
  const globalController = new AbortController();
  const globalTimeout = setTimeout(() => globalController.abort(new Error('Total scan budget exceeded')), 120_000);

  // ── Cancellation poller (every 5 seconds) ──────────────────────────────────
  const cancellationPoller = setInterval(async () => {
    if (await logger.isCancelRequested()) {
      clearInterval(cancellationPoller);
      globalController.abort(new Error('Cancelled by user'));
      await logger.cancelled();
    }
  }, 5_000);

  const baseCtx = {
    scanId,
    url,
    domain,
    logger,
    signal: globalController.signal,
    mode,
  };

  try {
    // ── 1. Initialize ─────────────────────────────────────────────────────────
    await logger.setScanStatus('INITIALIZING');

    // Resolve IP for snapshot
    let resolvedIp: string | null = null;
    try {
      const [addr] = await dns.resolve4(domain);
      resolvedIp = addr;
    } catch (_) {}

    // Write immutable snapshot
    await logger.writeSnapshot({
      targetUrl: url,
      normalizedDomain: domain,
      resolvedIp,
      userAgent: 'SKYBER-Security-Scanner/1.0',
      scannerVersion: SCANNER_VERSION,
      rulesetVersion: RULESET_VERSION,
      timestamp: new Date().toISOString(),
    });

    // Initialize all engine status rows (idempotent upsert)
    for (const code of ENGINE_CODES) {
      await (prisma as any).scanEngineStatus.upsert({
        where: { scan_id_engine_code: { scan_id: scanId, engine_code: code } },
        update: {},
        create: { scan_id: scanId, engine_code: code, status: 'PENDING' },
      });
    }

    await logger.log('CORE', 'INFO', 'SCAN_STARTED',
      mode === 'ACTIVE'
        ? `☠ BEAST MODE activated — intrusive scan initiated on ${domain}`
        : `Perimeter scan initiated`,
      { domain, mode, scannerVersion: SCANNER_VERSION, rulesetVersion: RULESET_VERSION }
    );

    await logger.setScanStatus('RUNNING');

    // ── 2. Parallel Phase: ENG-01, ENG-02, ENG-03 ────────────────────────────
    await logger.log('CORE', 'INFO', 'PARALLEL_PHASE_START',
      'Starting parallel scan engines (HTTP, TLS, DNS)'
    );

    const [eng01Result, eng02Result, eng03Result] = await Promise.allSettled([
      new Engine01_HTTP().execute(baseCtx),
      new Engine02_TLS().execute(baseCtx),
      new Engine03_DNS().execute(baseCtx),
    ]);

    // Check cancellation after parallel phase
    if (globalController.signal.aborted) {
      clearTimeout(globalTimeout);
      clearInterval(cancellationPoller);
      return;
    }

    const httpResponse = eng01Result.status === 'fulfilled' && eng01Result.value.status === 'COMPLETED'
      ? (eng01Result.value as any).artifact
      : null;

    // ── 3. Sequential Phase: ENG-04 + ENG-05 (depend on ENG-01) ──────────────
    if (!httpResponse) {
      // ENG-01 failed — skip ENG-04, ENG-05
      await logger.log('CORE', 'WARN', 'HTTP_FAILED_SKIP',
        'HTTP engine did not complete — skipping technology and client security analysis',
        { skippedEngines: ['ENG-04', 'ENG-05'] }
      );
      for (const code of ['ENG-04', 'ENG-05'] as EngineCode[]) {
        await logger.updateEngine(code, 'SKIPPED', { skip_reason: 'DEPENDENCY_FAILED' });
      }
    } else {
      await logger.log('CORE', 'INFO', 'HTTP_DEPENDENT_PHASE_START',
        'Starting HTTP-dependent engines (Tech Fingerprint, Client Security)'
      );

      const eng04 = new Engine04_TechFingerprint();
      const eng05 = new Engine05_ClientSecurity();

      const [eng04Result, eng05Result] = await Promise.allSettled([
        eng04.executeWithResponse(baseCtx, httpResponse),
        eng05.executeWithResponse(baseCtx, httpResponse),
      ]);

      // Check cancellation
      if (globalController.signal.aborted) {
        clearTimeout(globalTimeout);
        clearInterval(cancellationPoller);
        return;
      }

      // ── 4. ENG-06 depends on ENG-04 tech list ──────────────────────────────
      const techList = eng04Result.status === 'fulfilled' && eng04Result.value.status === 'COMPLETED'
        ? (eng04Result.value as any).artifact
        : null;

      if (!techList) {
        await logger.log('CORE', 'WARN', 'TECH_FAILED_SKIP',
          'Technology fingerprint engine did not complete — skipping vulnerability intelligence',
          { skippedEngines: ['ENG-06'] }
        );
        await logger.updateEngine('ENG-06', 'SKIPPED', { skip_reason: 'DEPENDENCY_FAILED' });
      } else {
        await logger.log('CORE', 'INFO', 'VULN_INTEL_PHASE_START',
          'Starting vulnerability intelligence engine'
        );
        await new Engine06_VulnIntel().executeWithTechList(baseCtx, techList);
      }
    }

    // ── Active-only engines: ENG-07, ENG-08 ───────────────────────────────────
    if (mode === 'ACTIVE') {
      await logger.log('CORE', 'INFO', 'BEAST_PHASE_START',
        '☠ Beast Mode: launching intrusive engines (SQLi Fuzzer, Dir Recon)'
      );
      await Promise.allSettled([
        new Engine07_SQLInjection().execute(baseCtx),
        new Engine08_DirRecon().execute(baseCtx),
      ]);
    }

    // Check cancellation before aggregation
    if (globalController.signal.aborted) {
      clearTimeout(globalTimeout);
      clearInterval(cancellationPoller);
      return;
    }

    // ── 5. Aggregate & Score ──────────────────────────────────────────────────
    await logger.setScanStatus('AGGREGATING');
    await logger.log('CORE', 'INFO', 'RISK_ENGINE_START', 'Calculating risk score from all findings');

    const { score, grade, criticalCount, highCount, mediumCount, lowCount } = await runRiskEngine(scanId, prisma);

    await logger.log('CORE', 'INFO', 'RISK_ENGINE_COMPLETE', 'Risk assessment complete', {
      score,
      grade,
      criticalCount,
      highCount,
      mediumCount,
      lowCount,
    });

    await logger.setScanStatus('GENERATING_REPORT');
    await logger.complete(score, grade);

    clearTimeout(globalTimeout);
    clearInterval(cancellationPoller);

  } catch (err: any) {
    clearTimeout(globalTimeout);
    clearInterval(cancellationPoller);
    console.error(`[Job ${job.id}] Scan failed:`, err);
    await logger.fail(err?.message || 'Unknown error');
    throw err;
  }
}

// ─── Worker ───────────────────────────────────────────────────────────────────
const worker = new Worker<ScanJobData>(QUEUE_NAME, handleScanJob, { connection });

worker.on('ready', async () => {
  console.log(`[Worker] Scanner Worker ready. Queue: ${QUEUE_NAME}`);
  await recoverStalledScans();
});

worker.on('error', (err) => {
  console.error('[Worker] Error:', err);
});

// ─── Graceful Shutdown ────────────────────────────────────────────────────────
process.on('SIGINT', async () => {
  console.log('[Worker] Shutting down...');
  await worker.close();
  await prisma.$disconnect();
  process.exit(0);
});
