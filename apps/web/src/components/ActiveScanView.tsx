"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CheckCircle2, Loader2, Clock, Terminal, XOctagon, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ENGINE_NAMES, EngineCode } from '@skyber/shared';

// ─── Types ────────────────────────────────────────────────────────────────────
interface EngineStatus {
  engine_code: EngineCode;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'SKIPPED';
  skip_reason?: string;
  finding_count: number;
  started_at?: string;
  completed_at?: string;
}

interface LogEntry {
  sequence: number;
  engine: string | null;
  level: 'INFO' | 'OK' | 'WARN' | 'ERROR';
  event_type: string;
  message: string;
  metadata?: Record<string, unknown>;
  timestamp?: string;
}

interface ActiveScanViewProps {
  scanId: string;
  target: string;
  initialEngineStatuses: EngineStatus[];
  initialLogs: LogEntry[];
  scanMode?: 'PASSIVE' | 'ACTIVE';
}

// ─── Default engine order ─────────────────────────────────────────────────────
const PASSIVE_ENGINES: EngineCode[] = ['ENG-01', 'ENG-02', 'ENG-03', 'ENG-04', 'ENG-05', 'ENG-06'];
const ACTIVE_ENGINES: EngineCode[] = [...PASSIVE_ENGINES, 'ENG-07', 'ENG-08'];

const ENGINE_DESCRIPTIONS: Record<EngineCode, string> = {
  'ENG-01': 'Header security, cookie flags, CORS abuse, verb tampering, and open redirect.',
  'ENG-02': 'Cipher suite strength, certificate expiration, and protocol support.',
  'ENG-03': 'SPF, DKIM, DMARC, CAA, DNS zone transfer, and subdomain enumeration.',
  'ENG-04': 'Fingerprinting server software, frameworks, and CMS versions.',
  'ENG-05': 'Scanning client-side scripts for library risks and XSS reflection.',
  'ENG-06': 'Querying OSV.dev and NVD for CVEs in detected dependency versions.',
  'ENG-07': 'Boolean-based, error-based, and time-based SQL injection fuzzing.',
  'ENG-08': 'Probing 200+ sensitive paths: .env, .git, admin panels, backups, API endpoints.',
};

export function ActiveScanView({
  scanId,
  target,
  initialEngineStatuses,
  initialLogs,
  scanMode = 'PASSIVE',
}: ActiveScanViewProps) {
  const router = useRouter();
  const isBeastMode = scanMode === 'ACTIVE';
  const DEFAULT_ENGINES: EngineStatus[] = (isBeastMode ? ACTIVE_ENGINES : PASSIVE_ENGINES).map(code => ({
    engine_code: code,
    status: 'PENDING' as const,
    finding_count: 0,
  }));

  // ── Initialize from server-side DB state (survives hard refresh) ──────────
  const buildEngineMap = (statuses: EngineStatus[]) => {
    const map: Record<string, EngineStatus> = {};
    for (const e of DEFAULT_ENGINES) map[e.engine_code] = e;
    for (const s of statuses) map[s.engine_code] = s;
    return map;
  };

  const [engineMap, setEngineMap] = useState<Record<string, EngineStatus>>(
    () => buildEngineMap(initialEngineStatuses)
  );
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [isConnected, setIsConnected] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const terminalRef = useRef<HTMLDivElement>(null);
  const lastSequenceRef = useRef(initialLogs.length > 0 ? Math.max(...initialLogs.map(l => l.sequence)) : 0);

  // ── Internal terminal scroll (NOT page scroll) ────────────────────────────
  const scrollTerminal = useCallback(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollTerminal();
  }, [logs, scrollTerminal]);

  // ── SSE Connection ─────────────────────────────────────────────────────────
  useEffect(() => {
    let es: EventSource;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    const connect = () => {
      // Last-Event-ID is sent automatically by native EventSource on reconnect
      // But since EventSource doesn't support custom headers, we pass it via URL param
      const url = `/api/scan/${scanId}/stream?lastSeq=${lastSequenceRef.current}`;
      es = new EventSource(url);

      es.onopen = () => setIsConnected(true);

      es.addEventListener('log', (e: MessageEvent) => {
        const data = JSON.parse(e.data) as LogEntry;
        lastSequenceRef.current = Math.max(lastSequenceRef.current, data.sequence);
        setLogs(prev => {
          // Deduplicate by sequence
          if (prev.some(l => l.sequence === data.sequence)) return prev;
          return [...prev, data];
        });
      });

      es.addEventListener('engine_update', (e: MessageEvent) => {
        const data = JSON.parse(e.data) as EngineStatus;
        setEngineMap(prev => ({
          ...prev,
          [data.engine_code]: { ...prev[data.engine_code], ...data },
        }));
      });

      es.addEventListener('complete', () => {
        es.close();
        setIsConnected(false);
        // Full page reload to ensure Server Component re-renders as AuditReportView
        window.location.reload();
      });

      es.addEventListener('cancelled', () => {
        es.close();
        setIsConnected(false);
        window.location.reload();
      });

      es.onerror = () => {
        setIsConnected(false);
        es.close();
        // Reconnect after 3s
        reconnectTimer = setTimeout(connect, 3_000);
      };
    };

    connect();

    return () => {
      clearTimeout(reconnectTimer);
      es?.close();
    };
  }, [scanId, router]);

  // ── Cancel handler ─────────────────────────────────────────────────────────
  const handleCancel = async () => {
    if (isCancelling) return;
    setIsCancelling(true);
    try {
      await fetch(`/api/scan/${scanId}/cancel`, { method: 'POST' });
    } catch (_) {
      setIsCancelling(false);
    }
  };

  const engines = (Object.values(engineMap) as EngineStatus[]).filter(e => !!e.engine_code);
  const completedCount = engines.filter(e => e.status === 'COMPLETED' || e.status === 'SKIPPED').length;
  const progress = Math.round((completedCount / engines.length) * 100);
  const activeEngine = engines.find(e => e.status === 'RUNNING');

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* ── Top Header Card ──────────────────────────────────────────────────── */}
      <div className="p-8 bg-[#111111] border border-white/5 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className={`w-2 h-2 rounded-full ${isBeastMode ? 'bg-red-500' : 'bg-[#9D7AFF]'} ${isConnected ? 'animate-ping' : 'opacity-30'}`} />
              <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-50 text-white">
                ACTIVE SEQUENCE / 01
              </span>
              {isConnected && (
                <span className="text-[9px] font-mono text-[#9D7AFF] tracking-widest uppercase">SOCKET / LIVE</span>
              )}
              {isBeastMode && (
                <span className="text-[9px] font-mono text-red-400 tracking-widest uppercase border border-red-500/40 px-1.5 py-0.5 animate-pulse">
                  ☠ BEAST MODE
                </span>
              )}
            </div>
            <h2 className="font-black text-3xl sm:text-5xl uppercase tracking-tight text-white truncate">
              {target}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-mono text-white">
            <div>
              <span className="opacity-40 block text-[9px] tracking-widest uppercase">ENGINES</span>
              <span className="font-black text-2xl">{completedCount} / {engines.length}</span>
            </div>
            <div className="pl-6 border-l border-white/10">
              <span className="opacity-40 block text-[9px] tracking-widest uppercase">PROGRESS</span>
              <span className="font-black text-2xl text-[#9D7AFF]">{progress}%</span>
            </div>
            <div className="flex items-center gap-2 pl-4 border-l border-white/10">
              <button
                onClick={handleCancel}
                disabled={isCancelling}
                className="p-2.5 border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 transition-colors disabled:opacity-40"
                title="Cancel Scan"
              >
                {isCancelling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XOctagon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        <div className="w-full bg-[#050505] border border-white/5 h-2 overflow-hidden">
          <div
            className="h-full bg-[#9D7AFF] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* ── Engine Module Grid ───────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] opacity-40 text-white">
            DIAGNOSTIC TELEMETRY (6 ENGINES)
          </span>
          <span className="text-[10px] font-mono opacity-50 text-white">PARALLEL PROBING</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {engines.map((eng) => {
            const isRunning = eng.status === 'RUNNING';
            const isCompleted = eng.status === 'COMPLETED';
            const isFailed = eng.status === 'FAILED';
            const isSkipped = eng.status === 'SKIPPED';
            const isPending = eng.status === 'PENDING';

            return (
              <div
                key={eng.engine_code}
                className={`p-5 transition-all bg-[#111111] border ${
                  isCompleted
                    ? 'border-white/10'
                    : isRunning
                      ? 'border-[#9D7AFF] shadow-[0_0_15px_-3px_rgba(157,122,255,0.3)]'
                      : isFailed
                        ? 'border-rose-500/40'
                        : 'border-white/5 opacity-40'
                }`}
              >
                <div className="flex items-start justify-between mb-3 text-white">
                  <div>
                    <span className="text-[9px] font-mono tracking-widest opacity-40 block">{eng.engine_code}</span>
                    <h4 className="font-black text-base uppercase tracking-wide">
                      {ENGINE_NAMES[eng.engine_code as EngineCode] || eng.engine_code}
                    </h4>
                  </div>

                  {isCompleted && (
                    <span className="flex items-center gap-1 text-[10px] font-mono text-[#9D7AFF] uppercase">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{eng.finding_count} findings</span>
                    </span>
                  )}
                  {isRunning && (
                    <span className="flex items-center gap-1 text-[10px] font-mono text-[#9D7AFF] uppercase animate-pulse">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>ACTIVE</span>
                    </span>
                  )}
                  {isPending && (
                    <span className="flex items-center gap-1 text-[10px] font-mono opacity-40 uppercase">
                      <Clock className="w-3 h-3" />
                      <span>QUEUED</span>
                    </span>
                  )}
                  {isFailed && (
                    <span className="flex items-center gap-1 text-[10px] font-mono text-rose-500 uppercase">
                      <AlertTriangle className="w-3 h-3" />
                      <span>FAILED</span>
                    </span>
                  )}
                  {isSkipped && (
                    <span className="flex items-center gap-1 text-[10px] font-mono opacity-40 uppercase">
                      <span>SKIPPED</span>
                    </span>
                  )}
                </div>

                <p className="text-xs opacity-60 leading-relaxed font-light text-white mb-3">
                  {ENGINE_DESCRIPTIONS[eng.engine_code as EngineCode]}
                </p>

                {isRunning && (
                  <div className="mt-2">
                    <div className="flex justify-between text-[10px] font-mono mb-1 text-[#9D7AFF]">
                      <span>Executing...</span>
                      <span className="animate-pulse">...</span>
                    </div>
                    <div className="w-full bg-[#050505] border border-white/5 h-1 overflow-hidden relative">
                      <div className="absolute inset-0 bg-[#9D7AFF]/20" />
                      <div className="h-full bg-[#9D7AFF] w-1/3 animate-[slide_1.5s_ease-in-out_infinite]" />
                    </div>
                  </div>
                )}

                {(isSkipped && eng.skip_reason) && (
                  <p className="text-[10px] font-mono text-white/30 mt-2">
                    {eng.skip_reason === 'NO_HTTPS' ? 'Target does not expose HTTPS' :
                     eng.skip_reason === 'DEPENDENCY_FAILED' ? 'Upstream engine failed' : eng.skip_reason}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Terminal Output ──────────────────────────────────────────────────── */}
      <div className="bg-[#050505] border border-white/10 text-white overflow-hidden shadow-2xl">
        <div className="bg-[#111111] px-4 py-3 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Terminal className="w-3.5 h-3.5 text-[#9D7AFF]" />
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-70">
              LOG STREAM • PERIMETER CORE
            </span>
          </div>
          <div className="flex items-center gap-3">
            {activeEngine && (
              <span className="text-[10px] font-mono opacity-50 text-white">
                {ENGINE_NAMES[activeEngine.engine_code as EngineCode]}
              </span>
            )}
            <span className={`text-[10px] font-mono tracking-widest uppercase ${isConnected ? 'text-[#9D7AFF]' : 'text-white/30'}`}>
              {isConnected ? 'SOCKET / LIVE' : 'RECONNECTING...'}
            </span>
          </div>
        </div>

        {/* The terminal div scrolls internally — NOT the page */}
        <div
          ref={terminalRef}
          className="p-4 font-mono text-xs h-64 overflow-y-auto space-y-1 leading-relaxed bg-[#050505]"
        >
          {logs.length === 0 && (
            <div className="text-white/30 italic">Waiting for engine output...</div>
          )}
          {logs.map((log) => (
            <div key={log.sequence} className="flex items-start gap-2 hover:bg-white/5 px-1 py-0.5">
              <span className="opacity-30 shrink-0 select-none text-[10px]">
                [{log.engine ?? 'CORE'}]
              </span>
              <span className={`px-1 text-[10px] font-bold shrink-0 border ${
                log.level === 'INFO'  ? 'border-white/20 text-white' :
                log.level === 'OK'   ? 'border-[#9D7AFF]/40 text-[#9D7AFF]' :
                log.level === 'WARN' ? 'border-amber-400/40 text-amber-400' :
                                       'border-rose-400/40 text-rose-400'
              }`}>
                {log.level}
              </span>
              <span className={`flex-1 break-all ${
                log.level === 'WARN'  ? 'text-amber-300' :
                log.level === 'OK'   ? 'text-[#9D7AFF]' :
                log.level === 'ERROR'? 'text-rose-400' : 'opacity-80'
              }`}>
                {log.message}
                {log.metadata && Object.keys(log.metadata).length > 0 && (
                  <span className="opacity-40 ml-2">
                    {Object.entries(log.metadata)
                      .filter(([k]) => !['event_type'].includes(k))
                      .map(([k, v]) => `${k}=${String(v)}`)
                      .join(' ')}
                  </span>
                )}
              </span>
            </div>
          ))}

          {isConnected && (
            <div className="flex items-center gap-2 text-[#9D7AFF] pt-1">
              <span className="select-none">&gt;</span>
              <span className="opacity-50">Awaiting engine output...</span>
              <span className="w-1.5 h-3 bg-[#9D7AFF] animate-pulse inline-block" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
