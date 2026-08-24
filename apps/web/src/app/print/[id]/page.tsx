import { PrismaClient } from "@skyber/database";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import Script from "next/script";
import { Shield, AlertTriangle, AlertCircle, Info, ShieldCheck, CheckCircle2, Clock, XOctagon } from "lucide-react";
import { ENGINE_NAMES, EngineCode } from "@skyber/shared";

const prisma = new PrismaClient();
export const revalidate = 0;

export default async function PrintReportPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const session = await getSession();
  const isAuthenticated = !!session?.userId;

  if (!isAuthenticated) return notFound();

  const scan = await prisma.scan.findUnique({
    where: { id },
    include: {
      target: true,
      findings: {
        include: { finding: true },
        orderBy: {
          finding: { severity: 'asc' }, 
        }
      },
    },
  });

  if (!scan) return notFound();

  // Fetch engine statuses for Perimeter Telemetry
  const engineStatuses = await (prisma as any).scanEngineStatus.findMany({
    where: { scan_id: id },
    orderBy: { engine_code: 'asc' },
  });

  const getSeverityIcon = (sev: string) => {
    switch (sev) {
      case 'CRITICAL': return <AlertTriangle className="w-5 h-5 text-rose-600" />;
      case 'HIGH': return <AlertCircle className="w-5 h-5 text-orange-600" />;
      case 'MEDIUM': return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      case 'LOW': return <Info className="w-5 h-5 text-blue-600" />;
      default: return <ShieldCheck className="w-5 h-5 text-slate-400" />;
    }
  };

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'CRITICAL': return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'HIGH': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'MEDIUM': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'LOW': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  // Sort findings by severity
  const severityOrder: Record<string, number> = { 'CRITICAL': 1, 'HIGH': 2, 'MEDIUM': 3, 'LOW': 4, 'INFO': 5 };
  const sortedFindings = [...scan.findings].sort((a, b) => 
    (severityOrder[a.finding.severity] || 99) - (severityOrder[b.finding.severity] || 99)
  );

  const criticalCount = scan.findings.filter(f => f.finding.severity === 'CRITICAL').length;
  const highCount = scan.findings.filter(f => f.finding.severity === 'HIGH').length;
  const mediumCount = scan.findings.filter(f => f.finding.severity === 'MEDIUM').length;
  const lowCount = scan.findings.filter(f => f.finding.severity === 'LOW').length;

  return (
    <div className="bg-white text-black min-h-screen font-sans p-8 print:p-0">
      <Script id="auto-print" strategy="lazyOnload">
        {`setTimeout(() => { window.print(); }, 1000);`}
      </Script>
      
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Cover / Header */}
        <div className="border-b-2 border-slate-900 pb-8">
          <div className="flex items-center gap-3 mb-6">
            <img src="/assets/logo-print.svg" alt="KineticScan Logo" className="h-10 w-auto" />
            <h1 className="text-2xl font-black uppercase tracking-widest">KineticSCAN Security Audit</h1>
          </div>
          <h2 className="text-5xl font-black mb-4 truncate">{scan.target.domain}</h2>
          <div className="text-sm font-mono text-slate-500 space-y-1">
            <p>Generated: {new Date(scan.completed_at || scan.started_at).toLocaleString()}</p>
            <p>Scan ID: {scan.id}</p>
            <p>Scan Mode: {(scan as any).scan_mode || 'PASSIVE'}</p>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="grid grid-cols-2 gap-8">
          <div className="border border-slate-200 p-6 rounded-lg bg-slate-50">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Overall Grade</h3>
            <div className="text-6xl font-black">{scan.grade || 'N/A'}</div>
            <div className="text-sm font-mono mt-2 text-slate-600">Score: {scan.score || 0} / 100</div>
          </div>
          
          <div className="border border-slate-200 p-6 rounded-lg bg-slate-50">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Vulnerability Breakdown</h3>
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between items-center"><span className="text-rose-600 font-bold">CRITICAL</span> <span>{criticalCount}</span></div>
              <div className="flex justify-between items-center"><span className="text-orange-600 font-bold">HIGH</span> <span>{highCount}</span></div>
              <div className="flex justify-between items-center"><span className="text-amber-600 font-bold">MEDIUM</span> <span>{mediumCount}</span></div>
              <div className="flex justify-between items-center"><span className="text-blue-600 font-bold">LOW</span> <span>{lowCount}</span></div>
            </div>
          </div>
        </div>



        {/* Perimeter Engines Telemetry */}
        {engineStatuses && engineStatuses.length > 0 && (
          <div>
            <h3 className="text-2xl font-black uppercase border-b-2 border-slate-900 pb-2 mb-8">Diagnostic Telemetry</h3>
            <div className="grid grid-cols-2 gap-4">
              {engineStatuses.map((eng: any) => {
                const name = ENGINE_NAMES[eng.engine_code as EngineCode] || eng.engine_code;
                return (
                  <div key={eng.engine_code} className="border border-slate-200 rounded p-4 text-sm break-inside-avoid bg-slate-50 flex items-center justify-between">
                    <div>
                      <div className="font-mono text-xs text-slate-500 mb-1">{eng.engine_code}</div>
                      <div className="font-bold uppercase tracking-wider">{name}</div>
                      {eng.skip_reason && <div className="text-xs italic text-slate-500 mt-1">Skipped: {eng.skip_reason}</div>}
                    </div>
                    <div className="text-right">
                      {eng.status === 'COMPLETED' && (
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs uppercase"><CheckCircle2 className="w-3 h-3"/> COMPLETED</div>
                          <div className="text-xs font-mono text-slate-500">{eng.finding_count} findings</div>
                        </div>
                      )}
                      {eng.status === 'SKIPPED' && (
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1 text-slate-400 font-bold text-xs uppercase"><Clock className="w-3 h-3"/> SKIPPED</div>
                        </div>
                      )}
                      {eng.status === 'FAILED' && (
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-1 text-rose-600 font-bold text-xs uppercase"><XOctagon className="w-3 h-3"/> FAILED</div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        <div className="page-break-after" style={{ pageBreakAfter: 'always' }} />

        {/* Detailed Findings */}
        <div>
          <h3 className="text-2xl font-black uppercase border-b-2 border-slate-900 pb-2 mb-8">Detailed Findings</h3>
          
          {sortedFindings.length === 0 ? (
            <p className="text-slate-500 italic">No vulnerabilities were discovered during this scan.</p>
          ) : (
            <div className="space-y-8">
              {sortedFindings.map((f, i) => (
                <div key={f.id} className="border border-slate-200 rounded-lg p-6 break-inside-avoid">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {getSeverityIcon(f.finding.severity)}
                        <span className={`text-xs font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getSeverityColor(f.finding.severity)}`}>
                          {f.finding.severity}
                        </span>
                        <span className="text-xs font-mono text-slate-500">{f.finding.rule_id}</span>
                      </div>
                      <h4 className="text-lg font-bold mt-2">{f.finding.title}</h4>
                    </div>
                    <div className="text-xs font-mono text-slate-400">#{i + 1}</div>
                  </div>

                  <div className="space-y-4 text-sm text-slate-700">
                    <div>
                      <h5 className="font-bold text-black mb-1">Description</h5>
                      <p className="leading-relaxed">{f.finding.description}</p>
                    </div>

                    <div>
                      <h5 className="font-bold text-black mb-1">Impact</h5>
                      <p className="leading-relaxed">{f.finding.impact}</p>
                    </div>

                    <div>
                      <h5 className="font-bold text-black mb-1">Remediation</h5>
                      <p className="leading-relaxed">{f.finding.recommendation}</p>
                    </div>
                    
                    {Array.isArray(f.finding.references) && f.finding.references.length > 0 && (
                      <div>
                        <h5 className="font-bold text-black mb-1">References</h5>
                        <ul className="list-disc list-inside text-blue-600 space-y-1">
                          {(f.finding.references as string[]).map((ref: string, idx: number) => (
                            <li key={idx}><a href={ref} target="_blank" rel="noreferrer" className="underline">{ref}</a></li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
