"use client";

import React, { useState } from 'react';
import { 
  Download,
  FileText,
  RefreshCw,
  Search, 
  ArrowUpRight,
  Lock,
  Plus
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AuthRequiredDialog } from './AuthRequiredDialog';
import { FindingDetailModal } from './FindingDetailModal';

export interface AuditReportViewProps {
  scanId: string;
  targetDomain: string;
  generatedAt: string;
  score: number;
  grade: string;
  findings: any[];
  isAuthenticated: boolean;
  scannerVersion?: string;
  rulesetVersion?: string;
  scanStatus?: string;
  scanMode?: 'PASSIVE' | 'ACTIVE';
}

export const AuditReportView: React.FC<AuditReportViewProps> = ({
  scanId,
  targetDomain,
  generatedAt,
  score,
  grade,
  findings,
  isAuthenticated,
  scannerVersion,
  rulesetVersion,
  scanStatus,
  scanMode = 'PASSIVE',
}) => {
  const isBeastMode = scanMode === 'ACTIVE';
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  
  const router = useRouter();
  
  // Auth gate — only used for INSPECT action
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authActionName, setAuthActionName] = useState('');

  // Finding Detail
  const [selectedFinding, setSelectedFinding] = useState<any>(null);

  const requireAuth = (actionName: string, callback: () => void) => {
    if (!isAuthenticated) {
      setAuthActionName(actionName);
      setAuthDialogOpen(true);
    } else {
      callback();
    }
  };

  const handleExportJSON = () => requireAuth('export report to JSON', () => {
    alert("Exporting JSON...");
  });

  const handleExportPDF = () => requireAuth('print or download PDF', () => {
    window.open(`/print/${scanId}`, '_blank');
  });

  const handleReRun = () => requireAuth('re-run perimeter scan', () => {
    alert("Re-running scan...");
  });

  // INSPECT is also gated
  const handleInspect = (finding: any) => requireAuth('inspect vulnerability details', () => {
    setSelectedFinding(finding);
  });

  const filteredFindings = findings.filter((f) => {
    const sTerm = searchTerm.toLowerCase();
    const matchSearch = f.finding.title.toLowerCase().includes(sTerm) || f.finding.category.toLowerCase().includes(sTerm) || f.finding.description.toLowerCase().includes(sTerm);
    const matchSev = severityFilter === 'ALL' || f.finding.severity === severityFilter;
    return matchSearch && matchSev;
  });

  const getSeverityBadgeClass = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'border-rose-500/40 text-rose-500 bg-rose-500/10';
      case 'HIGH': return 'border-orange-500/40 text-orange-500 bg-orange-500/10';
      case 'MEDIUM': return 'border-amber-400/40 text-amber-400 bg-amber-400/10';
      case 'LOW': return 'border-[#9D7AFF]/40 text-[#9D7AFF] bg-[#9D7AFF]/10';
      default: return 'border-white/20 text-white opacity-60';
    }
  };

  const criticalCount = findings.filter(f => f.finding.severity === 'CRITICAL').length;
  const highCount = findings.filter(f => f.finding.severity === 'HIGH').length;
  const mediumCount = findings.filter(f => f.finding.severity === 'MEDIUM').length;
  const lowCount = findings.filter(f => f.finding.severity === 'LOW').length;

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <AuthRequiredDialog 
        isOpen={authDialogOpen} 
        onOpenChange={setAuthDialogOpen} 
        actionName={authActionName} 
      />

      {/* Header Bar */}
      <div className="p-8 bg-[#111111] border border-white/5 flex flex-col md:flex-row md:items-end justify-between gap-6 shadow-2xl">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40 text-white">
              AUDIT RECORD
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 border border-[#9D7AFF]/40 text-[#9D7AFF] uppercase">
              {scanStatus ?? 'COMPLETED'}
            </span>
            {isBeastMode && (
              <span className="text-[10px] font-mono px-2 py-0.5 border border-red-500/50 text-red-400 bg-red-950/20 uppercase tracking-widest">
                ☠ BEAST MODE
              </span>
            )}
          </div>
          <h1 className="font-black text-3xl sm:text-5xl uppercase tracking-tight text-white truncate">
            {targetDomain}
          </h1>
          <p suppressHydrationWarning={true} className="text-xs font-mono opacity-50 mt-1 text-white">
            Generated {new Date(generatedAt).toLocaleString()} • Scan ID: {scanId.slice(0, 8)}
            {scannerVersion && ` • Scanner v${scannerVersion}`}
            {rulesetVersion && ` • Ruleset ${rulesetVersion}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportJSON}
            className="px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase border border-white/10 hover:border-white/40 hover:bg-white/5 text-white transition-all flex items-center gap-2"
          >
            <Download className="w-3 h-3" />
            <span>EXPORT JSON</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase border border-white/10 hover:border-white/40 hover:bg-white/5 text-white transition-all flex items-center gap-2"
          >
            <FileText className="w-3 h-3" />
            <span>PRINT / PDF</span>
          </button>
          <button
            onClick={handleReRun}
            className="px-5 py-2 text-xs font-bold font-mono tracking-[0.15em] uppercase border border-[#9D7AFF] hover:bg-white/5 text-[#9D7AFF] transition-all flex items-center gap-2"
          >
            <RefreshCw className="w-3 h-3" />
            <span>RE-RUN SCAN</span>
          </button>
          <button
            onClick={() => router.push('/')}
            className="px-5 py-2 text-xs font-bold font-mono tracking-[0.15em] uppercase border border-[#9D7AFF] bg-[#9D7AFF] hover:bg-[#8560f8] text-black transition-all flex items-center gap-2"
          >
            <Plus className="w-3 h-3" />
            <span>NEW SCAN</span>
          </button>
        </div>
      </div>

      {/* Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Overall Assessment */}
        <div className="lg:col-span-5 p-8 bg-[#111111] border border-white/5 shadow-2xl flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40 block mb-4 text-white">
              01. OVERALL ASSESSMENT
            </span>

            <div className="flex items-center gap-8 my-4 text-white">
              <div className="text-center shrink-0">
                <div className="font-black text-7xl leading-none">
                  {grade}
                </div>
                <div className="font-mono text-xs opacity-60 mt-1 uppercase tracking-wider">
                  {score} / 100
                </div>
              </div>

              <div className="border-l border-white/10 pl-6">
                <span className="text-[10px] font-mono tracking-widest uppercase border border-amber-400/40 text-amber-400 px-2 py-0.5 inline-block mb-2">
                  MODERATE VECTORS
                </span>
                <p className="text-xs opacity-70 leading-relaxed font-light">
                  Target exhibits fundamental security posture with some isolated critical findings. Remediation of highlighted vectors is recommended.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[11px] opacity-50 font-mono text-white">
            <span>MODEL: CVSS v3.1</span>
            <span>NON-INTRUSIVE</span>
          </div>
        </div>

        {/* Vulnerability Distribution */}
        <div className="lg:col-span-7 p-8 bg-[#111111] border border-white/5 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 text-white">
              <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40">
                02. DISTRIBUTION
              </span>
              <span className="text-[11px] font-mono opacity-50">
                TOTAL: {findings.length} FINDINGS
              </span>
            </div>

            <div className="space-y-4 mt-2">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1 text-white">
                  <span className="text-rose-500 font-bold uppercase tracking-wider">CRITICAL</span>
                  <span className="font-bold">{criticalCount}</span>
                </div>
                <div className="w-full bg-[#050505] border border-white/5 h-1.5 overflow-hidden">
                  <div className="bg-rose-500 h-full" style={{ width: `${Math.min(100, (criticalCount / 10) * 100)}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-mono mb-1 text-white">
                  <span className="text-orange-500 font-bold uppercase tracking-wider">HIGH</span>
                  <span className="font-bold">{highCount}</span>
                </div>
                <div className="w-full bg-[#050505] border border-white/5 h-1.5 overflow-hidden">
                  <div className="bg-orange-500 h-full" style={{ width: `${Math.min(100, (highCount / 20) * 100)}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-mono mb-1 text-white">
                  <span className="text-amber-400 font-bold uppercase tracking-wider">MEDIUM</span>
                  <span className="font-bold">{mediumCount}</span>
                </div>
                <div className="w-full bg-[#050505] border border-white/5 h-1.5 overflow-hidden">
                  <div className="bg-amber-400 h-full" style={{ width: `${Math.min(100, (mediumCount / 30) * 100)}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-mono mb-1 text-white">
                  <span className="text-[#9D7AFF] font-bold uppercase tracking-wider">LOW</span>
                  <span className="font-bold">{lowCount}</span>
                </div>
                <div className="w-full bg-[#050505] border border-white/5 h-1.5 overflow-hidden">
                  <div className="bg-[#9D7AFF] h-full" style={{ width: `${Math.min(100, (lowCount / 40) * 100)}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Findings Table */}
      <div className="bg-[#111111] border border-white/5 shadow-2xl relative">
        <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-white">
            <h3 className="font-black text-2xl uppercase tracking-wide">
              PERIMETER FINDINGS
            </h3>
            <p className="text-xs font-mono opacity-50 mt-0.5">
              Showing {filteredFindings.length} of {findings.length} verified vulnerabilities
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 border border-white/10 bg-[#050505] text-xs text-white">
              <Search className="w-3.5 h-3.5 opacity-40 shrink-0" />
              <input
                type="text"
                placeholder="Search CVE, category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent outline-hidden font-mono"
              />
            </div>
            <div className="flex items-center gap-1">
              {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors border ${
                    severityFilter === sev
                      ? 'bg-[#9D7AFF] text-black border-[#9D7AFF]'
                      : 'bg-transparent border-white/10 text-white opacity-60 hover:opacity-100 hover:bg-white/5'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto relative min-h-[400px]">
          <table className="w-full text-left text-xs font-mono text-white">
            <thead className="bg-[#050505] border-b border-white/5 opacity-80">
              <tr>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">VULNERABILITY ID</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">DESCRIPTION</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">SEVERITY</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className={`divide-y divide-white/5 ${!isAuthenticated ? 'blur-[6px] opacity-40 pointer-events-none select-none' : ''}`}>
              {filteredFindings.map((f, idx) => (
                <tr key={`${f.finding_id}-${idx}`} className="hover:bg-white/5 transition-colors">
                  <td className="py-4 px-6 font-bold text-[#9D7AFF] whitespace-nowrap">
                    {f.finding.rule_id || `SKY-SEC-${idx.toString().padStart(3, '0')}`}
                  </td>
                  <td className="py-4 px-6 font-sans text-sm max-w-md">
                    <div className="font-bold">{f.finding.title}</div>
                    <div className="text-xs opacity-50 font-mono mt-0.5">{f.finding.category}</div>
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap">
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${getSeverityBadgeClass(f.finding.severity)}`}>
                      {f.finding.severity}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleInspect(f)}
                      className="px-3 py-1 text-xs font-mono font-bold tracking-wider uppercase transition-colors inline-flex items-center gap-1 border bg-transparent text-white border-white/20 hover:bg-white/10"
                    >
                      <span>INSPECT</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Auth Paywall Overlay centered precisely over the table body */}
          {!isAuthenticated && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-6">
              <div className="bg-[#111111]/80 backdrop-blur-md p-8 max-w-sm text-center border border-white/10 shadow-2xl">
                <div className="mx-auto w-12 h-12 bg-[#9D7AFF]/10 rounded-full flex items-center justify-center mb-4 border border-[#9D7AFF]/20">
                  <Lock className="w-6 h-6 text-[#9D7AFF]" />
                </div>
                <h3 className="text-xl font-bold uppercase tracking-tight text-white mb-2">Findings Locked</h3>
                <p className="text-xs text-white/60 mb-6 font-mono leading-relaxed">
                  You must be logged in to view detailed vulnerability payload vectors and remediation steps.
                </p>
                <button
                  onClick={() => requireAuth('view findings', () => {})}
                  className="w-full py-2.5 bg-[#9D7AFF] text-black font-bold uppercase tracking-widest text-xs hover:bg-[#8560f8] transition-colors"
                >
                  Unlock Report
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Detail Modal */}
      {selectedFinding && (
        <FindingDetailModal 
          finding={selectedFinding} 
          onClose={() => setSelectedFinding(null)} 
        />
      )}
    </div>
  );
};
