import { z } from 'zod';
import * as crypto from 'crypto';

// ─── Engine Codes ─────────────────────────────────────────────────────────────
export const ENGINE_CODES = ['ENG-01', 'ENG-02', 'ENG-03', 'ENG-04', 'ENG-05', 'ENG-06', 'ENG-07', 'ENG-08'] as const;
export type EngineCode = typeof ENGINE_CODES[number];

export const ENGINE_NAMES: Record<EngineCode, string> = {
  'ENG-01': 'HTTP ANALYSIS',
  'ENG-02': 'TLS/SSL PROTOCOL',
  'ENG-03': 'DNS HYGIENE',
  'ENG-04': 'TECH FINGERPRINT',
  'ENG-05': 'CLIENT SECURITY',
  'ENG-06': 'VULNERABILITY INTEL',
  'ENG-07': 'SQLi FUZZER',
  'ENG-08': 'DIR RECON',
};

// ─── Status Enums ──────────────────────────────────────────────────────────────
export type ScanStatus =
  | 'QUEUED'
  | 'INITIALIZING'
  | 'RUNNING'
  | 'CANCEL_REQUESTED'
  | 'AGGREGATING'
  | 'GENERATING_REPORT'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export type EngineStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'SKIPPED';

export type SkipReason = 'NO_HTTPS' | 'DEPENDENCY_FAILED' | 'NOT_APPLICABLE' | 'CANCELLED';

export type LogLevel = 'INFO' | 'OK' | 'WARN' | 'ERROR';

export type ArtifactType =
  | 'HTTP_RESPONSE'
  | 'TLS_RESULT'
  | 'DNS_RESULT'
  | 'TECHNOLOGY_LIST'
  | 'CLIENT_SCRIPT_RESULT';

// ─── SSE Event Types ───────────────────────────────────────────────────────────
export type SseEventType = 'log' | 'engine_update' | 'complete' | 'cancelled';

export interface SseLogPayload {
  sequence: number;
  engine: string | null;
  level: LogLevel;
  event_type: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface SseEngineUpdatePayload {
  engineCode: EngineCode;
  status: EngineStatus;
  finding_count?: number;
  skip_reason?: SkipReason;
  error_code?: string;
  started_at?: string;
  completed_at?: string;
}

export interface SseEvent {
  type: SseEventType;
  data: SseLogPayload | SseEngineUpdatePayload | Record<string, unknown>;
}

// ─── Finding ───────────────────────────────────────────────────────────────────
export const FindingSchema = z.object({
  id: z.string(),
  rule_id: z.string(),
  rule_version: z.number().int().default(1),
  category: z.string(),
  title: z.string(),
  severity: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFORMATIONAL']),
  description: z.string(),
  impact: z.string(),
  recommendation: z.string(),
  references: z.array(z.string()),
  confidence: z.enum(['HIGH', 'MEDIUM', 'LOW']),
  proof: z.string().optional(), // Active mode PoC evidence
});

export type Finding = z.infer<typeof FindingSchema>;

// ─── Engine Result ─────────────────────────────────────────────────────────────
export interface EngineResult<TArtifact = unknown> {
  status: EngineStatus;
  skipReason?: SkipReason;
  artifact?: TArtifact;
  findingCount: number;
}

// ─── Scan Snapshot ─────────────────────────────────────────────────────────────
export interface ScanSnapshot {
  targetUrl: string;
  normalizedDomain: string;
  resolvedIp: string | null;
  userAgent: string;
  scannerVersion: string;
  rulesetVersion: string;
  timestamp: string; // ISO 8601
}

export function computeSnapshotHash(snapshot: ScanSnapshot): string {
  const canonical = JSON.stringify(snapshot, Object.keys(snapshot).sort());
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

// ─── Finding Fingerprint ────────────────────────────────────────────────────────
export function computeFindingFingerprint(
  scanId: string,
  ruleId: string,
  resource: string,
  evidence: string
): string {
  const input = `${scanId}:${ruleId}:${resource.toLowerCase().trim()}:${evidence.trim()}`;
  return crypto.createHash('sha256').update(input).digest('hex');
}

// ─── Legacy exports (kept for backward compatibility) ─────────────────────────
export interface ScannerInput {
  targetId: string;
  url: string;
  normalizedDomain: string;
}
