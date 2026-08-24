import React, { useState } from 'react';
import { VulnerabilityFinding, ThemeMode, SeverityLevel } from '../types';
import { 
  X, 
  CheckCircle2, 
  Copy, 
  Check, 
  ExternalLink, 
  Terminal 
} from 'lucide-react';

interface FindingDetailModalProps {
  finding: VulnerabilityFinding | null;
  theme: ThemeMode;
  onClose: () => void;
  onToggleResolved: (id: string) => void;
}

export const FindingDetailModal: React.FC<FindingDetailModalProps> = ({
  finding,
  theme,
  onClose,
  onToggleResolved,
}) => {
  const [copied, setCopied] = useState(false);
  const isDark = theme === 'dark';

  if (!finding) return null;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        id="finding-detail-dialog"
        className={`w-full max-w-3xl border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col ${
          isDark 
            ? 'bg-[#121212] border-[#F5F5F0]/15 text-[#F5F5F0]' 
            : 'bg-white border-[#0A0A0A]/15 text-[#0A0A0A]'
        }`}
      >
        {/* Modal Header */}
        <div className={`p-6 sm:p-8 border-b flex items-start justify-between gap-4 ${
          isDark ? 'border-[#F5F5F0]/10 bg-[#141414]' : 'border-[#0A0A0A]/10 bg-[#F9F9F6]'
        }`}>
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="font-mono text-xs font-bold text-[#E2FF31]">
                {finding.vulnId}
              </span>
              <span className={`px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider border ${getSeverityBadgeClass(finding.severity)}`}>
                {finding.severity} • CVSS {finding.cvss}
              </span>
              {finding.resolved && (
                <span className="px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider border border-[#E2FF31]/40 text-[#E2FF31] bg-[#E2FF31]/10 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  RESOLVED
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-tight leading-snug">
              {finding.description}
            </h2>
          </div>

          <button
            id="close-finding-modal-button"
            onClick={onClose}
            className={`p-2 border transition-colors ${
              isDark ? 'border-[#F5F5F0]/10 hover:border-[#E2FF31] text-[#F5F5F0]' : 'border-[#0A0A0A]/10 hover:border-[#0A0A0A] text-[#0A0A0A]'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 text-xs font-mono terminal-scrollbar">
          {/* Affected Endpoint */}
          {finding.endpoint && (
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] opacity-40 block mb-1.5 font-bold">
                AFFECTED TARGET / ENDPOINT
              </span>
              <div className={`p-3.5 border ${
                isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/15 text-[#E2FF31]' : 'bg-[#F9F9F6] border-[#0A0A0A]/15 text-[#0A0A0A]'
              }`}>
                {finding.endpoint}
              </div>
            </div>
          )}

          {/* Technical Impact */}
          {finding.impact && (
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] opacity-40 block mb-1.5 font-bold">
                TECHNICAL IMPACT
              </span>
              <p className="font-sans text-sm opacity-80 leading-relaxed font-light">
                {finding.impact}
              </p>
            </div>
          )}

          {/* Evidence */}
          {finding.evidence && (
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] opacity-40 block mb-1.5 font-bold">
                OBSERVED DIAGNOSTIC EVIDENCE
              </span>
              <div className={`p-3.5 border ${
                isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/15 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}>
                {finding.evidence}
              </div>
            </div>
          )}

          {/* Recommended Remediation & Code Snippet */}
          <div>
            <span className="text-[10px] uppercase tracking-[0.3em] opacity-40 block mb-1.5 font-bold">
              RECOMMENDED REMEDIATION
            </span>
            <p className="font-sans text-sm opacity-80 leading-relaxed font-light mb-3">
              {finding.recommendation}
            </p>

            {finding.remediationSnippet && (
              <div className="border border-[#F5F5F0]/15 bg-[#0A0A0A] overflow-hidden">
                <div className="bg-[#121212] px-3.5 py-2.5 border-b border-[#F5F5F0]/10 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] text-[#F5F5F0]/70 uppercase tracking-wider">
                    <Terminal className="w-3 h-3 text-[#E2FF31]" />
                    <span>CONFIGURATION FIX / MITIGATION</span>
                  </div>
                  <button
                    onClick={() => handleCopy(finding.remediationSnippet!)}
                    className="flex items-center gap-1 text-[10px] text-[#E2FF31] hover:underline uppercase transition-colors"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'COPIED' : 'COPY'}</span>
                  </button>
                </div>
                <pre className="p-4 font-mono text-xs text-[#F5F5F0]/90 overflow-x-auto terminal-scrollbar">
                  <code>{finding.remediationSnippet}</code>
                </pre>
              </div>
            )}
          </div>

          {/* References */}
          {finding.references && finding.references.length > 0 && (
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] opacity-40 block mb-1.5 font-bold">
                OFFICIAL ADVISORIES &amp; CVE REFERENCES
              </span>
              <ul className="space-y-1.5">
                {finding.references.map((ref, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <ExternalLink className="w-3.5 h-3.5 text-[#E2FF31] shrink-0" />
                    <span className="opacity-70 hover:opacity-100 hover:underline cursor-pointer">
                      {ref}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className={`p-5 border-t flex items-center justify-between gap-3 ${
          isDark ? 'border-[#F5F5F0]/10 bg-[#141414]' : 'border-[#0A0A0A]/10 bg-[#F9F9F6]'
        }`}>
          <div className="text-[10px] opacity-40 font-mono">
            INTERNAL ID: {finding.id}
          </div>

          <div className="flex items-center gap-3">
            <button
              id="toggle-resolve-finding-button"
              onClick={() => onToggleResolved(finding.id)}
              className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase flex items-center gap-2 transition-all ${
                finding.resolved
                  ? 'border border-[#F5F5F0]/20 opacity-60 hover:opacity-100'
                  : isDark
                    ? 'bg-[#E2FF31] text-black hover:bg-[#c9e81b]'
                    : 'bg-[#0A0A0A] text-[#F5F5F0] hover:bg-[#222]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{finding.resolved ? 'MARK UNRESOLVED' : 'MARK REMEDIATED'}</span>
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-mono font-semibold uppercase border border-inherit opacity-60 hover:opacity-100 transition-opacity"
            >
              CLOSE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
