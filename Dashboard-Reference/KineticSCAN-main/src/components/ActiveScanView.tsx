import React, { useState, useEffect, useRef } from 'react';
import { ThemeMode, ScanModule, TerminalLogEntry } from '../types';
import { 
  CheckCircle2, 
  Loader2, 
  Clock, 
  Terminal, 
  XOctagon, 
  Play, 
  Pause, 
  FastForward, 
  Globe, 
  Lock, 
  Server, 
  Cpu, 
  Code, 
  AlertTriangle 
} from 'lucide-react';

interface ActiveScanViewProps {
  target: string;
  theme: ThemeMode;
  onCancel: () => void;
  onComplete: () => void;
}

export const ActiveScanView: React.FC<ActiveScanViewProps> = ({
  target,
  theme,
  onCancel,
  onComplete,
}) => {
  const isDark = theme === 'dark';
  const [progress, setProgress] = useState(42);
  const [isPaused, setIsPaused] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(45);

  const [modules, setModules] = useState<ScanModule[]>([
    {
      id: 'mod-1',
      name: 'HTTP ANALYSIS',
      code: 'ENG-01',
      icon: 'globe',
      description: 'Header security, cookie flags, and misconfigured CORS policies.',
      status: 'completed',
      duration: '0.8s',
      progress: 100,
    },
    {
      id: 'mod-2',
      name: 'TLS/SSL PROTOCOL',
      code: 'ENG-02',
      icon: 'lock',
      description: 'Cipher suite strength, certificate expiration, and protocol support.',
      status: 'completed',
      duration: '1.2s',
      progress: 100,
    },
    {
      id: 'mod-3',
      name: 'DNS HYGIENE',
      code: 'ENG-03',
      icon: 'server',
      description: 'SPF, DKIM, and DMARC enforcement to prevent spoofing.',
      status: 'completed',
      duration: '0.5s',
      progress: 100,
    },
    {
      id: 'mod-4',
      name: 'TECH FINGERPRINT',
      code: 'ENG-04',
      icon: 'cpu',
      description: 'Fingerprinting server software, frameworks, and CMS versions.',
      status: 'running',
      duration: 'Active',
      progress: 42,
      substatus: 'Fingerprinting... 42%',
    },
    {
      id: 'mod-5',
      name: 'CLIENT SCRIPTS',
      code: 'ENG-05',
      icon: 'code',
      description: 'Scanning client-side bundles for exposed secrets and dependencies.',
      status: 'pending',
      duration: '--',
      progress: 0,
    },
    {
      id: 'mod-6',
      name: 'EXPOSURE FEEDS',
      code: 'ENG-06',
      icon: 'alert-triangle',
      description: 'Checking dark web feeds, pastebins, and known breach databases.',
      status: 'pending',
      duration: '--',
      progress: 0,
    },
  ]);

  const [logs, setLogs] = useState<TerminalLogEntry[]>([
    { id: '1', timestamp: '10:42:01', level: 'INFO', module: 'CORE', message: `Initializing perimeter scan sequence for target: ${target}` },
    { id: '2', timestamp: '10:42:02', level: 'INFO', module: 'DNS', message: 'Resolving A/AAAA and canonical CNAME records...' },
    { id: '3', timestamp: '10:42:02', level: 'OK', module: 'DNS', message: `Resolved target to 93.184.216.34 (Edge Gateway Node)` },
    { id: '4', timestamp: '10:42:03', level: 'INFO', module: 'HTTP', message: 'Probing standard egress ports (80, 443, 8080, 8443)...' },
    { id: '5', timestamp: '10:42:03', level: 'OK', module: 'HTTP', message: 'Port 443 active. Requesting HTTP/2 and HTTP/3 headers.' },
    { id: '6', timestamp: '10:42:04', level: 'WARN', module: 'HTTP', message: 'Missing Strict-Transport-Security (HSTS) header.' },
    { id: '7', timestamp: '10:42:04', level: 'INFO', module: 'TLS', message: 'Negotiating cryptographic cipher suites...' },
    { id: '8', timestamp: '10:42:05', level: 'OK', module: 'TLS', message: 'Certificate valid. DigiCert Global Root G2 (Expires in 284 days).' },
    { id: '9', timestamp: '10:42:06', level: 'INFO', module: 'TECH', message: 'Generating heuristic request payloads...' },
    { id: '10', timestamp: '10:42:07', level: 'EXEC', module: 'TECH', message: 'Sending signature probes [42/100]' },
  ]);

  const logEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Simulation timer
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => onComplete(), 1000);
          return 100;
        }

        const next = Math.min(prev + Math.floor(Math.random() * 6) + 3, 100);

        // Update module states according to progress
        setModules((prevMods) => {
          return prevMods.map((m) => {
            if (m.id === 'mod-4') {
              if (next >= 65) {
                return { ...m, status: 'completed', duration: '2.1s', progress: 100, substatus: 'Completed' };
              }
              return { ...m, progress: next, substatus: `Fingerprinting... ${next}%` };
            }
            if (m.id === 'mod-5') {
              if (next >= 65 && next < 85) {
                return { ...m, status: 'running', duration: 'Active', progress: (next - 65) * 5, substatus: 'Analyzing AST...' };
              } else if (next >= 85) {
                return { ...m, status: 'completed', duration: '1.4s', progress: 100, substatus: 'Completed' };
              }
            }
            if (m.id === 'mod-6') {
              if (next >= 85 && next < 100) {
                return { ...m, status: 'running', duration: 'Active', progress: (next - 85) * 6, substatus: 'Querying feeds...' };
              } else if (next >= 100) {
                return { ...m, status: 'completed', duration: '0.9s', progress: 100, substatus: 'Completed' };
              }
            }
            return m;
          });
        });

        // Add dynamic logs
        if (next >= 50 && next < 60 && !logs.some(l => l.message.includes('Brute-forcing'))) {
          setLogs((prev) => [
            ...prev,
            { id: String(Date.now()), timestamp: new Date().toLocaleTimeString(), level: 'DEBUG', module: 'DNS', message: 'Brute-forcing subdomains with wordlist: top-1000.txt...' },
            { id: String(Date.now() + 1), timestamp: new Date().toLocaleTimeString(), level: 'EXEC', module: 'DNS', message: `Discovered 'api.${target}' and 'staging.${target}'` },
          ]);
        } else if (next >= 70 && next < 80 && !logs.some(l => l.message.includes('Extracting bundled scripts'))) {
          setLogs((prev) => [
            ...prev,
            { id: String(Date.now()), timestamp: new Date().toLocaleTimeString(), level: 'INFO', module: 'JS', message: 'Extracting bundled webpack assets and inline script tags...' },
            { id: String(Date.now() + 1), timestamp: new Date().toLocaleTimeString(), level: 'OK', module: 'JS', message: 'Decompiled 14 JS bundles. No hardcoded AWS access keys detected.' },
          ]);
        } else if (next >= 88 && !logs.some(l => l.message.includes('Cross-referencing CVE database'))) {
          setLogs((prev) => [
            ...prev,
            { id: String(Date.now()), timestamp: new Date().toLocaleTimeString(), level: 'INFO', module: 'EXPOSURE', message: 'Cross-referencing CVE database & NVD feeds...' },
            { id: String(Date.now() + 1), timestamp: new Date().toLocaleTimeString(), level: 'WARN', module: 'EXPOSURE', message: 'Found 1 legacy API endpoint exposed on port 8080' },
            { id: String(Date.now() + 2), timestamp: new Date().toLocaleTimeString(), level: 'OK', module: 'CORE', message: 'Finalizing vulnerability scoring matrix and report synthesis...' },
          ]);
        }

        return next;
      });

      setTimeRemaining((prev) => Math.max(0, prev - 2));
    }, 900);

    return () => clearInterval(interval);
  }, [isPaused, onComplete, logs, target]);

  return (
    <div id="active-scan-container" className="p-6 sm:p-12 max-w-7xl mx-auto space-y-8">
      {/* Top Header Card */}
      <div className={`p-8 border ${
        isDark ? 'bg-[#141414] border-[#F5F5F0]/10 text-[#F5F5F0]' : 'bg-white border-[#0A0A0A]/10 text-[#0A0A0A]'
      }`}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-2 h-2 rounded-full bg-[#E2FF31] animate-ping" />
              <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-50">
                ACTIVE SEQUENCE / 01
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl uppercase tracking-tight">
              {target}
            </h2>
          </div>

          {/* Metrics & Fast forward */}
          <div className="flex flex-wrap items-center gap-6 text-xs font-mono">
            <div>
              <span className="opacity-40 block text-[9px] tracking-widest uppercase">REMAINING</span>
              <span className="font-display text-2xl">00:{timeRemaining.toString().padStart(2, '0')}</span>
            </div>

            <div className="pl-6 border-l border-inherit">
              <span className="opacity-40 block text-[9px] tracking-widest uppercase">PROGRESS</span>
              <span className="font-display text-2xl text-[#E2FF31]">{progress}%</span>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2 pl-4 border-l border-inherit">
              <button
                id="pause-resume-scan-button"
                onClick={() => setIsPaused(!isPaused)}
                className={`p-2.5 border transition-colors ${
                  isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/20 hover:border-[#E2FF31]' : 'bg-slate-100 border-[#0A0A0A]/20 hover:border-[#0A0A0A]'
                }`}
                title={isPaused ? 'Resume Scan' : 'Pause Scan'}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 text-[#E2FF31]" /> : <Pause className="w-3.5 h-3.5 text-amber-400" />}
              </button>

              <button
                id="fast-forward-scan-button"
                onClick={onComplete}
                className={`px-4 py-2 border font-bold text-[11px] font-mono uppercase tracking-wider flex items-center gap-2 transition-all ${
                  isDark 
                    ? 'bg-[#E2FF31] text-black border-[#E2FF31] hover:bg-[#c9e81b]' 
                    : 'bg-[#0A0A0A] text-[#F5F5F0] border-[#0A0A0A] hover:bg-[#222]'
                }`}
                title="Skip animation and generate report immediately"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span>COMPLETE</span>
              </button>

              <button
                id="cancel-scan-button"
                onClick={onCancel}
                className="p-2.5 border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 transition-colors"
                title="Cancel Scan"
              >
                <XOctagon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Big Razor Progress Bar */}
        <div className="w-full bg-[#0A0A0A] border border-[#F5F5F0]/10 h-2 overflow-hidden">
          <div 
            className="h-full bg-[#E2FF31] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Modules Grid */}
      <div>
        <div className="flex items-center justify-between mb-4 border-b border-[#F5F5F0]/10 pb-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] opacity-40">
            DIAGNOSTIC TELEMETRY (6 ENGINES)
          </span>
          <span className="text-[10px] font-mono opacity-50">
            PARALLEL PROBING
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => (
            <div
              key={mod.id}
              id={`active-module-${mod.id}`}
              className={`p-5 border transition-all ${
                mod.status === 'completed'
                  ? isDark
                    ? 'bg-[#141414] border-[#F5F5F0]/20'
                    : 'bg-white border-[#0A0A0A]/20'
                  : mod.status === 'running'
                    ? isDark
                      ? 'bg-[#181818] border-[#E2FF31]'
                      : 'bg-[#F9F9F6] border-[#0A0A0A]'
                    : isDark
                      ? 'bg-[#0F0F0F] border-[#F5F5F0]/5 opacity-40'
                      : 'bg-slate-100 border-[#0A0A0A]/5 opacity-40'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="text-[9px] font-mono tracking-widest opacity-40 block">{mod.code}</span>
                  <h4 className="font-display text-lg uppercase tracking-wide">
                    {mod.name}
                  </h4>
                </div>

                {mod.status === 'completed' && (
                  <span className="flex items-center gap-1 text-[10px] font-mono text-[#E2FF31] uppercase">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{mod.duration}</span>
                  </span>
                )}
                {mod.status === 'running' && (
                  <span className="flex items-center gap-1 text-[10px] font-mono text-[#E2FF31] uppercase animate-pulse">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>ACTIVE</span>
                  </span>
                )}
                {mod.status === 'pending' && (
                  <span className="flex items-center gap-1 text-[10px] font-mono opacity-40 uppercase">
                    <Clock className="w-3 h-3" />
                    <span>QUEUED</span>
                  </span>
                )}
              </div>

              <p className="text-xs opacity-70 leading-relaxed font-light mb-3">
                {mod.description}
              </p>

              {mod.status === 'running' && (
                <div className="mt-2">
                  <div className="flex justify-between text-[10px] font-mono mb-1 text-[#E2FF31]">
                    <span>{mod.substatus || 'Executing...'}</span>
                    <span>{mod.progress}%</span>
                  </div>
                  <div className="w-full bg-[#0A0A0A] border border-[#F5F5F0]/10 h-1 overflow-hidden">
                    <div 
                      className="bg-[#E2FF31] h-full transition-all duration-200"
                      style={{ width: `${mod.progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Terminal Output */}
      <div className="border border-[#F5F5F0]/15 bg-[#0A0A0A] text-[#F5F5F0] overflow-hidden">
        <div className="bg-[#121212] px-4 py-3 border-b border-[#F5F5F0]/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Terminal className="w-3.5 h-3.5 text-[#E2FF31]" />
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-70">
              LOG STREAM • PERIMETER CORE
            </span>
          </div>
          <span className="text-[10px] font-mono text-[#E2FF31] tracking-widest uppercase">
            SOCKET / LIVE
          </span>
        </div>

        <div className="p-4 font-mono text-xs h-64 overflow-y-auto terminal-scrollbar space-y-1 leading-relaxed bg-[#0A0A0A]">
          {logs.map((log) => (
            <div key={log.id} className="flex items-start gap-2 hover:bg-white/5 px-1 py-0.5">
              <span className="opacity-30 shrink-0 select-none">[{log.timestamp}]</span>
              <span className={`px-1 text-[10px] font-bold shrink-0 border ${
                log.level === 'INFO'
                  ? 'border-[#F5F5F0]/20 text-[#F5F5F0]'
                  : log.level === 'OK'
                    ? 'border-[#E2FF31]/40 text-[#E2FF31]'
                    : log.level === 'WARN'
                      ? 'border-amber-400/40 text-amber-400'
                      : log.level === 'EXEC'
                        ? 'border-purple-400/40 text-purple-400'
                        : 'border-rose-400/40 text-rose-400'
              }`}>
                {log.level}
              </span>
              <span className="opacity-50 shrink-0">[{log.module}]</span>
              <span className={`flex-1 break-all ${
                log.level === 'WARN' ? 'text-amber-300' : log.level === 'OK' ? 'text-[#E2FF31]' : 'opacity-80'
              }`}>
                {log.message}
              </span>
            </div>
          ))}

          <div className="flex items-center gap-2 text-[#E2FF31] pt-1">
            <span className="select-none">&gt;</span>
            <span className="opacity-50">Awaiting vector response...</span>
            <span className="w-1.5 h-3 bg-[#E2FF31] blinking-cursor inline-block" />
          </div>

          <div ref={logEndRef} />
        </div>
      </div>
    </div>
  );
};
