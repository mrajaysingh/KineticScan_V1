import { ScanLogger } from '../ScanLogger';
import { EngineCode, EngineResult, EngineStatus, SkipReason } from '@skyber/shared';

export type ScanMode = 'PASSIVE' | 'ACTIVE';

// ─── Engine Execution Context ─────────────────────────────────────────────────
export interface EngineContext {
  scanId: string;
  url: string;       // Normalized target URL (https://... or http://...)
  domain: string;    // Hostname only e.g. "example.com"
  logger: ScanLogger;
  signal: AbortSignal; // Combined cancellation + per-engine timeout signal
  mode: ScanMode;   // PASSIVE (default) or ACTIVE (Beast Mode)
}

// ─── Base Engine ──────────────────────────────────────────────────────────────
export abstract class BaseEngine {
  abstract readonly engineCode: EngineCode;
  abstract readonly timeoutMs: number;
  // Active mode timeout — 4x longer to allow fuzzing
  get activeTimeoutMs(): number { return this.timeoutMs * 4; }

  // Entry point — called by the orchestrator
  async execute(ctx: EngineContext): Promise<EngineResult> {
    const { logger, signal, mode } = ctx;
    const isActive = mode === 'ACTIVE';

    await logger.updateEngine(this.engineCode, 'RUNNING', { started_at: new Date() });
    await logger.log(
      this.engineCode, 'INFO', 'ENGINE_STARTED',
      `Engine ${this.engineCode} started [${isActive ? '☠ BEAST MODE' : 'PASSIVE'}]`
    );

    // Heartbeat every 8 seconds while running
    const heartbeatInterval = setInterval(
      () => logger.heartbeat(this.engineCode),
      8_000,
    );

    try {
      // Use longer timeout in active mode for fuzzing operations
      const timeout = isActive ? this.activeTimeoutMs : this.timeoutMs;
      const timeoutSignal = AbortSignal.timeout(timeout);

      // Create a combined signal manually (AbortSignal.any() is Node 20+)
      const combinedController = new AbortController();
      const onAbort = () => combinedController.abort(signal.reason ?? timeoutSignal.reason);
      signal.addEventListener('abort', onAbort, { once: true });
      timeoutSignal.addEventListener('abort', onAbort, { once: true });

      let result: EngineResult;
      const ctxWithSignal = { ...ctx, signal: combinedController.signal };
      try {
        // Dispatch to active or passive implementation
        if (isActive && this.runActive) {
          await logger.log(this.engineCode, 'INFO', 'ACTIVE_MODE_START', 'Switching to intrusive probe mode');
          result = await this.runActive(ctxWithSignal);
        } else {
          result = await this.run(ctxWithSignal);
        }
        // Pacing delay (passive: 2-5s, active: less pacing since probes take real time)
        const pacingMs = isActive ? Math.random() * 1000 + 500 : Math.random() * 3000 + 2000;
        await new Promise(r => setTimeout(r, pacingMs));
      } finally {
        signal.removeEventListener('abort', onAbort);
        timeoutSignal.removeEventListener('abort', onAbort);
      }

      clearInterval(heartbeatInterval);

      await logger.updateEngine(this.engineCode, result.status, {
        completed_at: new Date(),
        skip_reason: result.skipReason,
        finding_count: result.findingCount,
      });

      const logLevel = result.status === 'COMPLETED' ? 'OK' : result.status === 'SKIPPED' ? 'INFO' : 'WARN';
      await logger.log(
        this.engineCode,
        logLevel,
        'ENGINE_COMPLETED',
        `Engine ${this.engineCode} ${result.status.toLowerCase()}${result.skipReason ? ` (${result.skipReason})` : ''}`,
      );

      return result;
    } catch (err: any) {
      clearInterval(heartbeatInterval);

      const isTimeout = err?.name === 'TimeoutError' || err?.code === 'ABORT_ERR';
      const errorCode = isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR';
      const errorMessage = err?.message || 'Unknown error';

      await logger.updateEngine(this.engineCode, 'FAILED', {
        completed_at: new Date(),
        error_code: errorCode,
        error_message: errorMessage.slice(0, 500),
      });

      await logger.log(
        this.engineCode,
        'ERROR',
        'ENGINE_FAILED',
        `Engine ${this.engineCode} failed: ${isTimeout ? 'Timeout exceeded' : 'Unexpected error'}`,
        { error_code: errorCode },
      );

      return { status: 'FAILED', findingCount: 0 };
    }
  }

  // Passive implementation — required by all engines
  protected abstract run(ctx: EngineContext): Promise<EngineResult>;

  // Active / Beast Mode implementation — optional, falls back to passive if not implemented
  protected runActive?(ctx: EngineContext): Promise<EngineResult>;

  // Convenience: skip with a reason
  protected skip(skipReason: SkipReason): EngineResult {
    return { status: 'SKIPPED', skipReason, findingCount: 0 };
  }
}
