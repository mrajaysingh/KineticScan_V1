import React, { useState } from 'react';
import { ThemeMode } from '../types';
import { 
  Copy, 
  Check, 
  Terminal, 
  ShieldCheck 
} from 'lucide-react';

interface DocumentationViewProps {
  theme: ThemeMode;
}

export const DocumentationView: React.FC<DocumentationViewProps> = ({ theme }) => {
  const isDark = theme === 'dark';
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyCode = (code: string, index: number) => {
    navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const curlExample = `curl -X POST https://api.skyber.io/v2/scans \\
  -H "Authorization: Bearer sk_live_9942a8fe72b" \\
  -H "Content-Type: application/json" \\
  -d '{
    "target": "example.com",
    "depth": "full",
    "ports": [80, 443, 8080, 8443],
    "webhook_url": "https://yourapp.com/webhooks/security"
  }'`;

  const nodeExample = `import { SkyberClient } from '@skyber/sdk';

const skyber = new SkyberClient({
  apiKey: process.env.SKYBER_API_KEY
});

const scan = await skyber.scans.create({
  target: 'example.com',
  vectors: ['http', 'tls', 'dns', 'ports']
});

console.log(\`Scan initiated: \${scan.id}, status: \${scan.status}\`);`;

  return (
    <div id="documentation-view-container" className="p-6 sm:p-12 max-w-6xl mx-auto space-y-8">
      {/* Header Bar */}
      <div className={`p-8 border ${
        isDark ? 'bg-[#141414] border-[#F5F5F0]/10 text-[#F5F5F0]' : 'bg-white border-[#0A0A0A]/10 text-[#0A0A0A]'
      }`}>
        <div className="flex items-center gap-3 mb-2">
          <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40">
            SYSTEM SPECIFICATION &amp; RUNBOOK
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 border border-[#E2FF31]/40 text-[#E2FF31] uppercase">
            SPEC / v2.4
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl uppercase tracking-tight">
          ENGINE RUNBOOK &amp; TELEMETRY
        </h1>
        <p className="text-xs sm:text-sm opacity-70 mt-2 max-w-2xl font-light leading-relaxed">
          Comprehensive documentation on deterministic vulnerability grading scales, perimeter telemetry vectors, and CI/CD RESTful automation.
        </p>
      </div>

      {/* Section 1: Grading Scale */}
      <div className={`p-8 border ${
        isDark ? 'bg-[#141414] border-[#F5F5F0]/10' : 'bg-white border-[#0A0A0A]/10'
      }`}>
        <div className="flex items-center justify-between mb-4 border-b border-inherit pb-3">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40 block">
              01. MATHEMATICAL MODEL
            </span>
            <h2 className="font-display text-2xl uppercase tracking-wide">
              DETERMINISTIC GRADING MATRIX
            </h2>
          </div>
          <span className="text-[10px] font-mono opacity-50">
            CVSS v3.1 / NIST SP 800-53
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs mt-6">
          <div className={`p-5 border ${
            isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/10' : 'bg-[#F9F9F6] border-[#0A0A0A]/10'
          }`}>
            <div className="flex items-center justify-between font-bold text-[#E2FF31] mb-2">
              <span className="text-sm font-display">GRADE A+ / A</span>
              <span className="text-[11px]">90 — 100</span>
            </div>
            <p className="font-sans text-xs opacity-70 font-light leading-relaxed">
              Zero high or critical findings. Strict HSTS, CSP with nonces, TLS 1.3 only, valid SPF/DKIM/DMARC hygiene.
            </p>
          </div>

          <div className={`p-5 border ${
            isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/10' : 'bg-[#F9F9F6] border-[#0A0A0A]/10'
          }`}>
            <div className="flex items-center justify-between font-bold text-sky-400 mb-2">
              <span className="text-sm font-display">GRADE B+ / B</span>
              <span className="text-[11px]">80 — 89</span>
            </div>
            <p className="font-sans text-xs opacity-70 font-light leading-relaxed">
              Minor non-critical disclosures. Missing optional security headers or minor cookie flag omissions.
            </p>
          </div>

          <div className={`p-5 border ${
            isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/10' : 'bg-[#F9F9F6] border-[#0A0A0A]/10'
          }`}>
            <div className="flex items-center justify-between font-bold text-amber-400 mb-2">
              <span className="text-sm font-display">GRADE C</span>
              <span className="text-[11px]">70 — 79</span>
            </div>
            <p className="font-sans text-xs opacity-70 font-light leading-relaxed">
              High-severity finding present (e.g. CORS origin reflection with credentials, outdated TLS cipher suites).
            </p>
          </div>

          <div className={`p-5 border ${
            isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/10' : 'bg-[#F9F9F6] border-[#0A0A0A]/10'
          }`}>
            <div className="flex items-center justify-between font-bold text-orange-400 mb-2">
              <span className="text-sm font-display">GRADE D</span>
              <span className="text-[11px]">60 — 69</span>
            </div>
            <p className="font-sans text-xs opacity-70 font-light leading-relaxed">
              Multiple high-severity vectors or unauthenticated administrative panels accessible on perimeter.
            </p>
          </div>

          <div className={`p-5 border sm:col-span-2 ${
            isDark ? 'bg-[#0A0A0A] border-[#F5F5F0]/10' : 'bg-[#F9F9F6] border-[#0A0A0A]/10'
          }`}>
            <div className="flex items-center justify-between font-bold text-rose-500 mb-2">
              <span className="text-sm font-display">GRADE F (CRITICAL RISK)</span>
              <span className="text-[11px]">&lt; 60</span>
            </div>
            <p className="font-sans text-xs opacity-70 font-light leading-relaxed">
              Active exploit vector detected (e.g. Remote Code Execution, HTTP/2 Rapid Reset, exposed database ports 5432/3306 without authentication).
            </p>
          </div>
        </div>
      </div>

      {/* Section 2: API & Automation */}
      <div className={`p-8 border ${
        isDark ? 'bg-[#141414] border-[#F5F5F0]/10' : 'bg-white border-[#0A0A0A]/10'
      }`}>
        <div className="flex items-center justify-between mb-4 border-b border-inherit pb-3">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase opacity-40 block">
              02. CI/CD INTEGRATION
            </span>
            <h2 className="font-display text-2xl uppercase tracking-wide">
              PIPELINE AUTOMATION
            </h2>
          </div>
          <span className="text-[10px] font-mono opacity-50">
            GITHUB ACTIONS / GITLAB CI
          </span>
        </div>

        {/* Code Snippets */}
        <div className="space-y-6 mt-6">
          <div className="border border-[#F5F5F0]/15 bg-[#0A0A0A] overflow-hidden">
            <div className="bg-[#121212] px-4 py-3 border-b border-[#F5F5F0]/10 flex items-center justify-between text-xs font-mono text-[#F5F5F0]">
              <span className="text-[10px] font-mono tracking-widest uppercase opacity-70">cURL TRIGGER EXAMPLE</span>
              <button
                onClick={() => copyCode(curlExample, 1)}
                className="flex items-center gap-1.5 text-[#E2FF31] hover:underline transition-colors uppercase text-[10px]"
              >
                {copiedIndex === 1 ? <Check className="w-3 h-3 text-[#E2FF31]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedIndex === 1 ? 'COPIED' : 'COPY'}</span>
              </button>
            </div>
            <pre className="p-4 font-mono text-xs text-[#F5F5F0]/90 overflow-x-auto terminal-scrollbar">
              <code>{curlExample}</code>
            </pre>
          </div>

          <div className="border border-[#F5F5F0]/15 bg-[#0A0A0A] overflow-hidden">
            <div className="bg-[#121212] px-4 py-3 border-b border-[#F5F5F0]/10 flex items-center justify-between text-xs font-mono text-[#F5F5F0]">
              <span className="text-[10px] font-mono tracking-widest uppercase opacity-70">TYPESCRIPT / NODE.JS SDK</span>
              <button
                onClick={() => copyCode(nodeExample, 2)}
                className="flex items-center gap-1.5 text-[#E2FF31] hover:underline transition-colors uppercase text-[10px]"
              >
                {copiedIndex === 2 ? <Check className="w-3 h-3 text-[#E2FF31]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedIndex === 2 ? 'COPIED' : 'COPY'}</span>
              </button>
            </div>
            <pre className="p-4 font-mono text-xs text-[#F5F5F0]/90 overflow-x-auto terminal-scrollbar">
              <code>{nodeExample}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
