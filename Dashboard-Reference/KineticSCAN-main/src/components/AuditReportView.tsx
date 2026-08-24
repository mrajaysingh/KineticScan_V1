import React, { useState } from 'react';
import { AuditReportData, VulnerabilityFinding, ThemeMode, SeverityLevel } from '../types';
import { FindingDetailModal } from './FindingDetailModal';
import { 
  Download, 
  FileText, 
  RefreshCw, 
  Search, 
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';

interface AuditReportViewProps {
  report: AuditReportData;
  theme: ThemeMode;
  onReScan: (target: string) => void;
}

export const AuditReportView: React.FC<AuditReportViewProps> = ({
  report,
  theme,
  onReScan,
}) => {
  const isDark = theme === 'dark';
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [selectedFinding, setSelectedFinding] = useState<VulnerabilityFinding | null>(null);
  const [findingsList, setFindingsList] = useState<VulnerabilityFinding[]>(report.findings);

  const handleToggleResolved = (id: string) => {
    setFindingsList((prev) =>
      prev.map((f) => (f.id === id ? { ...f, resolved: !f.resolved } : f))
    );
    if (selectedFinding && selectedFinding.id === id) {
      setSelectedFinding((prev) => (prev ? { ...prev, resolved: !prev.resolved } : null));
    }
  };

  const filteredFindings = findingsList.filter((finding) => {
    const matchesSearch =
      finding.vulnId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      finding.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      finding.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity =
      severityFilter === 'ALL' || finding.severity.toUpperCase() === severityFilter.toUpperCase();

    return matchesSearch && matchesSeverity;
  });

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `skyber-audit-${report.target}-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportPDF = () => {
    window.print();
  };

  const getSeverityBadgeClass = (severity: SeverityLevel) => {
    switch (severity) {
      case 'Critical':
        return 'border-rose-500/40 text-rose-500 bg-rose-500/10';
      case 'High':
        return 'border-orange-500/40 text-orange-500 bg-orange-500/10';
      case 'Medium':
        return 'border-amber-400/40 text-amber-400 bg-amber-400/10';
      case 'Low':
        return 'border-[#E2FF31]/40 text-[#E2FF31] bg-[#E2FF31]/10';
      default:
        return 'border-inherit text-inherit opacity-60';
    }
  };

  return (
    <div id="audit-report-container" className="p-6 sm:p-12 max-w-7xl mx-auto space-y-8">
      {/* Header Bar */}
      <div className={`p-8 border flex flex-col md:flex-row md:items-end justify-between gap-6 ${
        isDark ? 'bg-[#141414] border-[#F5F5F0]/10 text-[#F5F5F0]' : 'bg-white border-[#0A0A0A]/10 text-[#0A0A0A]'
      }`}>
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40">
              AUDIT RECORD / MMXXIV
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 border border-[#E2FF31]/40 text-[#E2FF31] uppercase">
              VERIFIED
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl uppercase tracking-tight">
            {report.target}
          </h1>
          <p className="text-xs font-mono opacity-50 mt-1">
            Generated on {report.generatedAt} • Engine v2.4
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            id="export-json-button"
            onClick={handleExportJSON}
            className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase border flex items-center gap-2 transition-all ${
              isDark 
                ? 'bg-[#0A0A0A] border-[#F5F5F0]/20 hover:border-[#E2FF31] text-[#F5F5F0]' 
                : 'bg-white border-[#0A0A0A]/20 hover:border-[#0A0A0A] text-[#0A0A0A]'
            }`}
          >
            <Download className="w-3 h-3" />
            <span>EXPORT JSON</span>
          </button>

          <button
            id="export-pdf-button"
            onClick={handleExportPDF}
            className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase border flex items-center gap-2 transition-all ${
              isDark 
                ? 'bg-[#0A0A0A] border-[#F5F5F0]/20 hover:border-[#E2FF31] text-[#F5F5F0]' 
                : 'bg-white border-[#0A0A0A]/20 hover:border-[#0A0A0A] text-[#0A0A0A]'
            }`}
          >
            <FileText className="w-3 h-3" />
            <span>PRINT / PDF</span>
          </button>

          <button
            id="rescan-target-button"
            onClick={() => onReScan(report.target)}
            className={`px-5 py-2 text-xs font-bold font-mono tracking-[0.15em] uppercase flex items-center gap-2 transition-all ${
              isDark
                ? 'bg-[#E2FF31] text-black hover:bg-[#c9e81b]'
                : 'bg-[#0A0A0A] text-[#F5F5F0] hover:bg-[#222]'
            }`}
          >
            <RefreshCw className="w-3 h-3" />
            <span>RE-RUN SCAN</span>
          </button>
        </div>
      </div>

      {/* Top Grid: Overall Assessment & Vulnerability Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Overall Assessment */}
        <div 
          id="overall-assessment-card"
          className={`lg:col-span-5 p-8 border flex flex-col justify-between ${
            isDark ? 'bg-[#141414] border-[#F5F5F0]/10' : 'bg-white border-[#0A0A0A]/10'
          }`}
        >
          <div>
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40 block mb-4">
              01. OVERALL ASSESSMENT
            </span>

            <div className="flex items-center gap-8 my-4">
              {/* Score Display */}
              <div className="text-center shrink-0">
                <div className="font-display text-7xl leading-none">
                  {report.overallGrade}
                </div>
                <div className="font-mono text-xs opacity-60 mt-1 uppercase tracking-wider">
                  {report.overallScore} / 100
                </div>
              </div>

              {/* Assessment Narrative */}
              <div className="border-l border-inherit pl-6">
                <span className="text-[10px] font-mono tracking-widest uppercase border border-amber-400/40 text-amber-400 px-2 py-0.5 inline-block mb-2">
                  MODERATE VECTORS
                </span>
                <p className="text-xs opacity-75 leading-relaxed font-light">
                  {report.summary}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-inherit flex items-center justify-between text-[11px] opacity-50 font-mono">
            <span>MODEL: CVSS v3.1</span>
            <span>NON-INTRUSIVE</span>
          </div>
        </div>

        {/* Right: Vulnerability Distribution */}
        <div 
          id="vulnerability-distribution-card"
          className={`lg:col-span-7 p-8 border flex flex-col justify-between ${
            isDark ? 'bg-[#141414] border-[#F5F5F0]/10' : 'bg-white border-[#0A0A0A]/10'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40">
                02. DISTRIBUTION
              </span>
              <span className="text-[11px] font-mono opacity-50">
                TOTAL: {report.distribution.critical + report.distribution.high + report.distribution.medium + report.distribution.low} FINDINGS
              </span>
            </div>

            {/* Severity Distribution Bars */}
            <div className="space-y-3.5 mt-2">
              {/* Critical */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-rose-500 font-bold uppercase tracking-wider">CRITICAL</span>
                  <span className="font-bold">{report.distribution.critical}</span>
                </div>
                <div className="w-full bg-[#0A0A0A] border border-[#F5F5F0]/10 h-1.5 overflow-hidden">
                  <div 
                    className="bg-rose-500 h-full" 
                    style={{ width: `${Math.min(100, (report.distribution.critical / 50) * 100)}%` }} 
                  />
                </div>
              </div>

              {/* High */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-orange-500 font-bold uppercase tracking-wider">HIGH</span>
                  <span className="font-bold">{report.distribution.high}</span>
                </div>
                <div className="w-full bg-[#0A0A0A] border border-[#F5F5F0]/10 h-1.5 overflow-hidden">
                  <div 
                    className="bg-orange-500 h-full" 
                    style={{ width: `${Math.min(100, (report.distribution.high / 50) * 100)}%` }} 
                  />
                </div>
              </div>

              {/* Medium */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-amber-400 font-bold uppercase tracking-wider">MEDIUM</span>
                  <span className="font-bold">{report.distribution.medium}</span>
                </div>
                <div className="w-full bg-[#0A0A0A] border border-[#F5F5F0]/10 h-1.5 overflow-hidden">
                  <div 
                    className="bg-amber-400 h-full" 
                    style={{ width: `${Math.min(100, (report.distribution.medium / 50) * 100)}%` }} 
                  />
                </div>
              </div>

              {/* Low */}
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-[#E2FF31] font-bold uppercase tracking-wider">LOW</span>
                  <span className="font-bold">{report.distribution.low}</span>
                </div>
                <div className="w-full bg-[#0A0A0A] border border-[#F5F5F0]/10 h-1.5 overflow-hidden">
                  <div 
                    className="bg-[#E2FF31] h-full" 
                    style={{ width: `${Math.min(100, (report.distribution.low / 50) * 100)}%` }} 
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-inherit flex items-center justify-between text-[11px] opacity-50 font-mono">
            <span>REMEDIATED: {findingsList.filter(f => f.resolved).length}</span>
            <span>ACTIVE: {findingsList.filter(f => !f.resolved).length}</span>
          </div>
        </div>
      </div>

      {/* Detailed Findings Table Card */}
      <div 
        id="detailed-findings-table-card"
        className={`border overflow-hidden ${
          isDark ? 'bg-[#141414] border-[#F5F5F0]/10' : 'bg-white border-[#0A0A0A]/10'
        }`}
      >
        {/* Table Toolbar */}
        <div className="p-6 border-b border-inherit flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl uppercase tracking-wide">
              PERIMETER FINDINGS
            </h3>
            <p className="text-xs font-mono opacity-50 mt-0.5">
              Showing {filteredFindings.length} of {findingsList.length} verified vulnerabilities
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className={`flex items-center gap-2 px-3 py-1.5 border text-xs flex-1 sm:w-60 ${
              isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/20 text-white' : 'bg-white border-[#0A0A0A]/20 text-[#0A0A0A]'
            }`}>
              <Search className="w-3.5 h-3.5 opacity-40 shrink-0" />
              <input
                type="text"
                placeholder="Search CVE, category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent outline-hidden font-mono"
              />
            </div>

            {/* Severity Filter */}
            <div className="flex items-center gap-1">
              {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors border ${
                    severityFilter === sev
                      ? isDark
                        ? 'bg-[#E2FF31] text-black border-[#E2FF31]'
                        : 'bg-[#0A0A0A] text-[#F5F5F0] border-[#0A0A0A]'
                      : isDark
                        ? 'bg-[#0A0A0A] border-[#F5F5F0]/15 opacity-60 hover:opacity-100'
                        : 'bg-slate-100 border-[#0A0A0A]/15 opacity-60 hover:opacity-100'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className={`border-b opacity-60 ${
              isDark ? 'bg-[#0F0F0F] border-[#F5F5F0]/10' : 'bg-slate-100 border-[#0A0A0A]/10'
            }`}>
              <tr>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">VULNERABILITY ID</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">DESCRIPTION</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">SEVERITY</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider">CVSS</th>
                <th className="py-4 px-6 font-semibold uppercase tracking-wider text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-inherit">
              {filteredFindings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center opacity-40 font-mono">
                    No matching vulnerabilities found.
                  </td>
                </tr>
              ) : (
                filteredFindings.map((finding) => (
                  <tr 
                    key={finding.id}
                    className={`hover:bg-white/5 transition-colors ${
                      finding.resolved ? 'opacity-40 line-through' : ''
                    }`}
                  >
                    <td className="py-4 px-6 font-bold text-[#E2FF31] whitespace-nowrap">
                      {finding.vulnId}
                    </td>
                    <td className="py-4 px-6 font-sans text-sm max-w-md">
                      <div className="font-semibold">{finding.description}</div>
                      <div className="text-xs opacity-50 font-mono mt-0.5">{finding.category}</div>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${getSeverityBadgeClass(finding.severity)}`}>
                        {finding.severity}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-bold text-sm whitespace-nowrap">
                      {finding.cvss.toFixed(1)}
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        id={`view-details-${finding.id}`}
                        onClick={() => setSelectedFinding(finding)}
                        className={`px-3 py-1 text-xs font-mono font-bold tracking-wider uppercase transition-colors inline-flex items-center gap-1 border ${
                          isDark 
                            ? 'bg-[#0A0A0A] text-[#F5F5F0] border-[#F5F5F0]/20 hover:border-[#E2FF31]' 
                            : 'bg-white text-[#0A0A0A] border-[#0A0A0A]/20 hover:border-[#0A0A0A]'
                        }`}
                      >
                        <span>INSPECT</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for detail view */}
      <FindingDetailModal
        finding={selectedFinding}
        theme={theme}
        onClose={() => setSelectedFinding(null)}
        onToggleResolved={handleToggleResolved}
      />
    </div>
  );
};
