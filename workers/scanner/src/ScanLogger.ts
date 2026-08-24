import IORedis from 'ioredis';
import { PrismaClient } from '@skyber/database';
import {
  EngineCode,
  EngineStatus,
  LogLevel,
  SkipReason,
  ArtifactType,
  ScanSnapshot,
  Finding,
  computeSnapshotHash,
  computeFindingFingerprint,
} from '@skyber/shared';

// ─── Constants ────────────────────────────────────────────────────────────────
export const SCANNER_VERSION = '1.0.0';
export const RULESET_VERSION = '2026.08.23';

// ─── ScanLogger ───────────────────────────────────────────────────────────────
// Central event emitter. Injected into every engine.
// Enforces the contract: DB = truth, Redis = real-time transport.
// Raw secrets, IP addresses, and record values must never appear in `message`.
// Sensitive data belongs in ScanFinding.metadata (masked).

export class ScanLogger {
  constructor(
    private readonly scanId: string,
    private readonly prisma: PrismaClient,
    private readonly redis: IORedis,
  ) {}

  private get redisChannel(): string {
    return `scan:${this.scanId}`;
  }

  private async nextSequence(): Promise<number> {
    return this.redis.incr(`scan:${this.scanId}:seq`);
  }

  private publish(type: string, data: unknown): void {
    // Fire-and-forget — SSE transport. DB write already committed.
    this.redis.publish(this.redisChannel, JSON.stringify({ type, data })).catch(() => {});
  }

  // ─── Core Logging ──────────────────────────────────────────────────────────
  async log(
    engine: EngineCode | 'CORE' | null,
    level: LogLevel,
    event_type: string,
    message: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    // Generate sequence BEFORE DB insert. Gaps are acceptable.
    const sequence = await this.nextSequence();

    try {
      await this.prisma.scanLog.create({
        data: {
          scan_id: this.scanId,
          sequence,
          engine,
          level,
          event_type,
          message,
          metadata: (metadata as any) ?? undefined,
        },
      });

      this.publish('log', { sequence, engine, level, event_type, message, metadata });
    } catch (err) {
      // If DB insert fails, the sequence number is abandoned. Gap is fine.
      console.error(`[ScanLogger] Failed to write log (seq ${sequence}):`, err);
    }
  }

  // ─── Engine Status ─────────────────────────────────────────────────────────
  async updateEngine(
    engineCode: EngineCode,
    status: EngineStatus,
    extra?: {
      skip_reason?: SkipReason;
      error_code?: string;
      error_message?: string;
      finding_count?: number;
      started_at?: Date;
      completed_at?: Date;
    },
  ): Promise<void> {
    const data: Record<string, unknown> = { status };
    if (extra?.skip_reason !== undefined) data.skip_reason = extra.skip_reason;
    if (extra?.error_code !== undefined) data.error_code = extra.error_code;
    if (extra?.error_message !== undefined) data.error_message = extra.error_message;
    if (extra?.finding_count !== undefined) data.finding_count = extra.finding_count;
    if (extra?.started_at !== undefined) data.started_at = extra.started_at;
    if (extra?.completed_at !== undefined) data.completed_at = extra.completed_at;
    if (status === 'RUNNING') data.attempt_count = { increment: 1 };

    try {
      await (this.prisma as any).scanEngineStatus.upsert({
        where: { scan_id_engine_code: { scan_id: this.scanId, engine_code: engineCode } },
        update: data,
        create: {
          scan_id: this.scanId,
          engine_code: engineCode,
          ...data,
          attempt_count: status === 'RUNNING' ? 1 : 0,
        },
      });

      this.publish('engine_update', { engine_code: engineCode, status, ...extra });
    } catch (err) {
      console.error(`[ScanLogger] Failed to update engine status ${engineCode}:`, err);
    }
  }

  // ─── Heartbeat (cheap — no log row, no Redis publish) ──────────────────────
  async heartbeat(engineCode: EngineCode): Promise<void> {
    try {
      await (this.prisma as any).scanEngineStatus.updateMany({
        where: { scan_id: this.scanId, engine_code: engineCode },
        data: { last_heartbeat_at: new Date() },
      });
    } catch (_) {
      // Silently ignore heartbeat failures
    }
  }

  // ─── Raw Artifact Storage ──────────────────────────────────────────────────
  async storeArtifact(
    engineCode: EngineCode,
    artifactType: ArtifactType,
    data: unknown,
  ): Promise<void> {
    try {
      await (this.prisma as any).scanArtifact.upsert({
        where: { scan_id_artifact_type: { scan_id: this.scanId, artifact_type: artifactType } },
        update: { data: data as any },
        create: {
          scan_id: this.scanId,
          engine_code: engineCode,
          artifact_type: artifactType,
          data: data as any,
        },
      });
    } catch (err) {
      console.error(`[ScanLogger] Failed to store artifact ${artifactType}:`, err);
    }
  }

  // ─── Finding Persistence (per-engine, immediately on discovery) ─────────────
  async persistFinding(
    engineCode: EngineCode,
    finding: Finding,
    resource: string = '',
    evidenceValue: string = '',
    evidenceMetadata?: Record<string, unknown>,
  ): Promise<void> {
    const fingerprint = computeFindingFingerprint(this.scanId, finding.rule_id, resource, evidenceValue);

    try {
      // 1. Upsert global finding catalog
      const dbFinding = await this.prisma.finding.upsert({
        where: { rule_id: finding.rule_id },
        update: {
          title: finding.title,
          description: finding.description,
          severity: finding.severity,
          rule_version: finding.rule_version ?? 1,
        },
        create: {
          rule_id: finding.rule_id,
          rule_version: finding.rule_version ?? 1,
          category: finding.category,
          severity: finding.severity,
          title: finding.title,
          description: finding.description,
          impact: finding.impact,
          recommendation: finding.recommendation,
          references: finding.references,
        },
      });

      // 2. Upsert scan-specific finding instance (fingerprint is the idempotency key)
      await (this.prisma as any).scanFinding.upsert({
        where: { scan_id_fingerprint: { scan_id: this.scanId, fingerprint } },
        update: {},
        create: {
          scan_id: this.scanId,
          finding_id: dbFinding.id,
          fingerprint,
          evidence: evidenceValue,
          metadata: evidenceMetadata ?? undefined,
        },
      });

      // 3. Increment engine finding_count
      await (this.prisma as any).scanEngineStatus.updateMany({
        where: { scan_id: this.scanId, engine_code: engineCode },
        data: { finding_count: { increment: 1 } },
      });

      // 4. Publish FINDING_CREATED event
      await this.log(engineCode, 'WARN', 'FINDING_CREATED', finding.title, {
        rule_id: finding.rule_id,
        severity: finding.severity,
        category: finding.category,
      });
    } catch (err) {
      console.error(`[ScanLogger] Failed to persist finding ${finding.rule_id}:`, err);
    }
  }

  // ─── Scan Snapshot (write-once) ────────────────────────────────────────────
  async writeSnapshot(snapshot: ScanSnapshot): Promise<void> {
    const existing = await this.prisma.scan.findUnique({
      where: { id: this.scanId },
      select: { snapshot: true },
    });

    if (existing?.snapshot) {
      // Already written — never overwrite
      return;
    }

    const snapshot_hash = computeSnapshotHash(snapshot);

    await this.prisma.scan.update({
      where: { id: this.scanId },
      data: {
        snapshot: snapshot as any,
        snapshot_hash,
        scanner_version: snapshot.scannerVersion,
        ruleset_version: snapshot.rulesetVersion,
        resolved_ip: snapshot.resolvedIp,
      },
    });
  }

  // ─── Scan Status ──────────────────────────────────────────────────────────
  async setScanStatus(status: string): Promise<void> {
    await this.prisma.scan.update({
      where: { id: this.scanId },
      data: { status },
    });
    this.publish('scan_status', { status });
  }

  // ─── Complete ─────────────────────────────────────────────────────────────
  async complete(score: number, grade: string): Promise<void> {
    await this.prisma.scan.update({
      where: { id: this.scanId },
      data: {
        status: 'COMPLETED',
        score,
        grade,
        completed_at: new Date(),
      },
    });
    this.publish('complete', { score, grade });
    await this.log(null, 'OK', 'SCAN_COMPLETED', `Scan complete. Score: ${score}/100 (${grade})`);
  }

  async fail(reason: string): Promise<void> {
    await this.prisma.scan.update({
      where: { id: this.scanId },
      data: { status: 'FAILED', completed_at: new Date() },
    }).catch(() => {});
    this.publish('complete', { failed: true, reason });
    await this.log(null, 'ERROR', 'SCAN_FAILED', `Scan failed: ${reason}`);
  }

  async cancelled(): Promise<void> {
    await this.prisma.scan.update({
      where: { id: this.scanId },
      data: { status: 'CANCELLED', completed_at: new Date() },
    }).catch(() => {});
    this.publish('cancelled', {});
    await this.log(null, 'INFO', 'SCAN_CANCELLED', 'Scan cancelled by user');
  }

  // ─── Cancellation Check ────────────────────────────────────────────────────
  async isCancelRequested(): Promise<boolean> {
    const scan = await this.prisma.scan.findUnique({
      where: { id: this.scanId },
      select: { status: true },
    });
    return scan?.status === 'CANCEL_REQUESTED';
  }
}
