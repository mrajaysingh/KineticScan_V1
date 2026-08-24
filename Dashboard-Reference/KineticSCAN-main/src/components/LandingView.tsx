import React, { useState } from 'react';
import { ThemeMode } from '../types';
import { 
  Globe, 
  Lock, 
  Server, 
  Radio, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  AlertOctagon, 
  Zap,
  ArrowUpRight
} from 'lucide-react';

interface LandingViewProps {
  theme: ThemeMode;
  onStartScan: (targetUrl: string) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  theme,
  onStartScan,
}) => {
  const [targetInput, setTargetInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const isDark = theme === 'dark';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = targetInput.trim();
    if (!cleaned) {
      setErrorMsg('Please enter a valid domain or IP to scan.');
      return;
    }
    setErrorMsg('');
    onStartScan(cleaned);
  };

  const handleQuickSelect = (domain: string) => {
    setTargetInput(domain);
    onStartScan(domain);
  };

  return (
    <div id="landing-view-container" className="flex flex-col min-h-[calc(100vh-4rem)] relative">
      {/* Hero Section */}
      <section className={`relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 px-6 sm:px-12 border-b ${
        isDark ? 'border-[#F5F5F0]/10 bg-[#0A0A0A]' : 'border-[#0A0A0A]/10 bg-[#F5F5F0]'
      }`}>
        {/* Subtle grid background */}
        <div className="max-w-6xl mx-auto grid grid-cols-12 gap-8 relative z-10">
          {/* Left vertical architectural index */}
          <div className="hidden lg:flex col-span-1 border-r border-[#F5F5F0]/10 flex-col justify-between pb-8">
            <span className="vertical-text text-[10px] font-mono tracking-[0.4em] uppercase opacity-40 py-4">
              PERIMETER — MMXXIV
            </span>
            <span className="font-display text-4xl text-[#E2FF31]">01</span>
          </div>

          {/* Center Main Exploration */}
          <div className="col-span-12 lg:col-span-11 flex flex-col justify-center">
            {/* Top metadata eyebrow */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[10px] font-mono tracking-[0.3em] uppercase opacity-50">
                01. AUTOMATED SURFACE AUDIT
              </span>
              <div className="w-12 h-[1px] bg-current opacity-30"></div>
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 border border-inherit text-[10px] font-mono tracking-widest uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E2FF31] animate-ping" />
                <span>SYSTEMS LIVE</span>
              </div>
            </div>

            {/* Display Hero Title */}
            <h1 className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[7vw] leading-[0.88] tracking-tight uppercase mb-6">
              ASSESS PERIMETER <br/>
              <span className="mask-text pl-6 sm:pl-16 md:pl-24 block">
                BEFORE EXPLOIT.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="max-w-xl text-sm sm:text-base md:text-lg leading-relaxed opacity-75 font-light mb-10">
              Enterprise-grade perimeter diagnostic engine. Translating complex exposed services, TLS certificates, and CVE misconfigurations into mathematical clarity.
            </p>

            {/* URL Input Form */}
            <form 
              onSubmit={handleSubmit}
              className="max-w-2xl mb-6"
            >
              <div className={`flex flex-col sm:flex-row items-center gap-2 p-2 border transition-all ${
                isDark 
                  ? 'bg-[#141414] border-[#F5F5F0]/20 focus-within:border-[#E2FF31]' 
                  : 'bg-white border-[#0A0A0A]/20 focus-within:border-[#0A0A0A]'
              }`}>
                <div className="flex items-center gap-3 px-3 w-full sm:w-auto flex-1">
                  <Globe className="w-4 h-4 opacity-50 shrink-0" />
                  <input
                    id="target-url-input"
                    type="text"
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    placeholder="e.g. app.domain.com or 198.51.100.42"
                    className="w-full py-2 bg-transparent text-sm sm:text-base font-mono outline-hidden placeholder:opacity-40"
                  />
                </div>

                <button
                  id="start-free-scan-button"
                  type="submit"
                  className={`w-full sm:w-auto px-7 py-3 text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all shrink-0 cursor-pointer ${
                    isDark
                      ? 'bg-[#E2FF31] text-black hover:bg-[#c9e81b]'
                      : 'bg-[#0A0A0A] text-[#F5F5F0] hover:bg-[#222]'
                  }`}
                >
                  <span>EXECUTE SCAN</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {errorMsg && (
                <p className="text-rose-400 text-xs mt-2 font-mono">{errorMsg}</p>
              )}

              {/* Quick launch presets */}
              <div className="flex flex-wrap items-center gap-2 mt-4 text-xs font-mono">
                <span className="opacity-40 uppercase tracking-widest text-[10px]">PRESETS:</span>
                {['example.com', 'production-cluster-01', 'core-api-prod'].map((target) => (
                  <button
                    key={target}
                    type="button"
                    onClick={() => handleQuickSelect(target)}
                    className={`px-2.5 py-0.5 border text-[11px] transition-colors ${
                      isDark
                        ? 'border-[#F5F5F0]/15 text-[#F5F5F0]/80 hover:border-[#E2FF31] hover:text-[#E2FF31]'
                        : 'border-[#0A0A0A]/15 text-[#0A0A0A]/80 hover:border-[#0A0A0A]'
                    }`}
                  >
                    {target}
                  </button>
                ))}
              </div>
            </form>

            {/* Non-intrusive guarantee note */}
            <div className="flex items-center gap-2 text-xs font-mono opacity-50 tracking-wider">
              <Lock className="w-3 h-3" />
              <span>NON-INVASIVE PASSIVE TELEMETRY • ZERO LATENCY OVERHEAD</span>
            </div>
          </div>
        </div>
      </section>

      {/* Deterministic Grading Section */}
      <section className={`py-16 sm:py-24 px-6 sm:px-12 border-b ${
        isDark ? 'bg-[#0F0F0F] border-[#F5F5F0]/10' : 'bg-white border-[#0A0A0A]/10'
      }`}>
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4 border-b border-[#F5F5F0]/10 pb-6">
            <div>
              <span className="text-[10px] font-mono tracking-[0.3em] uppercase opacity-40 block mb-1">
                02. SCORING MATRIX
              </span>
              <h2 className="font-display text-3xl sm:text-4xl tracking-tight uppercase">
                DETERMINISTIC GRADING
              </h2>
            </div>
            <p className="text-xs sm:text-sm opacity-60 max-w-md font-light">
              Rigorous mathematical translation of multi-vector CVE vectors into actionable enterprise posture indices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Grade A Card */}
            <div 
              id="grade-a-card"
              className={`p-8 border flex flex-col justify-between transition-all group ${
                isDark 
                  ? 'bg-[#141414] border-[#F5F5F0]/10 hover:border-[#E2FF31]' 
                  : 'bg-[#F9F9F6] border-[#0A0A0A]/10 hover:border-[#0A0A0A]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-6">
                  <span className="font-mono text-xs tracking-widest opacity-40">INDEX / 01</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase border border-[#E2FF31]/40 text-[#E2FF31] bg-[#E2FF31]/10">
                    PASSED
                  </span>
                </div>
                <div className="font-display text-6xl tracking-tight mb-3">
                  GRADE A
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-2">
                  SECURE &amp; COMPLIANT
                </h3>
                <p className="text-xs opacity-70 leading-relaxed font-light">
                  Zero critical vectors. Modern TLS 1.3 cryptographic suites, strict CSP headers, and verified DNS hygiene.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-inherit flex items-center justify-between text-xs font-mono opacity-60">
                <span>SCORE: 90 — 100</span>
                <span>MINIMAL RISK</span>
              </div>
            </div>

            {/* Grade C Card */}
            <div 
              id="grade-c-card"
              className={`p-8 border flex flex-col justify-between transition-all group ${
                isDark 
                  ? 'bg-[#141414] border-[#F5F5F0]/10 hover:border-amber-400' 
                  : 'bg-[#F9F9F6] border-[#0A0A0A]/10 hover:border-[#0A0A0A]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-6">
                  <span className="font-mono text-xs tracking-widest opacity-40">INDEX / 02</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase border border-amber-400/40 text-amber-400 bg-amber-400/10">
                    ACTION NEEDED
                  </span>
                </div>
                <div className="font-display text-6xl tracking-tight mb-3 text-amber-400">
                  GRADE C
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-2">
                  VULNERABLE PERIMETER
                </h3>
                <p className="text-xs opacity-70 leading-relaxed font-light">
                  Identified configuration defects, missing HSTS enforcement, or unauthenticated secondary endpoints.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-inherit flex items-center justify-between text-xs font-mono opacity-60">
                <span>SCORE: 70 — 79</span>
                <span>MODERATE RISK</span>
              </div>
            </div>

            {/* Grade F Card */}
            <div 
              id="grade-f-card"
              className={`p-8 border flex flex-col justify-between transition-all group ${
                isDark 
                  ? 'bg-[#141414] border-[#F5F5F0]/10 hover:border-rose-500' 
                  : 'bg-[#F9F9F6] border-[#0A0A0A]/10 hover:border-[#0A0A0A]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-6">
                  <span className="font-mono text-xs tracking-widest opacity-40">INDEX / 03</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase border border-rose-500/40 text-rose-500 bg-rose-500/10">
                    CRITICAL
                  </span>
                </div>
                <div className="font-display text-6xl tracking-tight mb-3 text-rose-500">
                  GRADE F
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-2">
                  IMMEDIATE THREAT
                </h3>
                <p className="text-xs opacity-70 leading-relaxed font-light">
                  Critical exposure detected. High probability of unauthenticated RCE, exposed databases, or active zero-day exploitation.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-inherit flex items-center justify-between text-xs font-mono opacity-60">
                <span>SCORE: &lt; 60</span>
                <span>HIGH RISK</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comprehensive Scanning Engine Section */}
      <section className={`py-16 sm:py-24 px-6 sm:px-12 flex-1 ${
        isDark ? 'bg-[#0A0A0A]' : 'bg-[#F5F5F0]'
      }`}>
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4 border-b border-[#F5F5F0]/10 pb-6">
            <div>
              <span className="text-[10px] font-mono tracking-[0.3em] uppercase opacity-40 block mb-1">
                03. CAPABILITIES
              </span>
              <h2 className="font-display text-3xl sm:text-4xl tracking-tight uppercase">
                DIAGNOSTIC ENGINES
              </h2>
            </div>
            <p className="text-xs sm:text-sm opacity-60 max-w-md font-light">
              Continuous multi-layer probing across external attack vectors and transport layers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: HTTP Analysis */}
            <div 
              id="feature-http-card"
              className={`p-6 border transition-all ${
                isDark 
                  ? 'bg-[#141414] border-[#F5F5F0]/10 hover:border-[#E2FF31]' 
                  : 'bg-white border-[#0A0A0A]/10 hover:border-[#0A0A0A]'
              }`}
            >
              <div className="font-mono text-[10px] opacity-40 mb-4 tracking-widest uppercase">
                ENGINE / 01
              </div>
              <h3 className="font-display text-xl tracking-wide uppercase mb-2">
                HTTP ANALYSIS
              </h3>
              <p className="text-xs opacity-70 leading-relaxed font-light">
                Header security, cookie flags, CSP nonces, and misconfigured CORS origin reflection policies.
              </p>
            </div>

            {/* Card 2: TLS/SSL Validation */}
            <div 
              id="feature-tls-card"
              className={`p-6 border transition-all ${
                isDark 
                  ? 'bg-[#141414] border-[#F5F5F0]/10 hover:border-[#E2FF31]' 
                  : 'bg-white border-[#0A0A0A]/10 hover:border-[#0A0A0A]'
              }`}
            >
              <div className="font-mono text-[10px] opacity-40 mb-4 tracking-widest uppercase">
                ENGINE / 02
              </div>
              <h3 className="font-display text-xl tracking-wide uppercase mb-2">
                TLS VALIDATION
              </h3>
              <p className="text-xs opacity-70 leading-relaxed font-light">
                Cryptographic cipher strength, certificate chain validity, ALPN negotiation, and protocol downgrade resistance.
              </p>
            </div>

            {/* Card 3: DNS Records */}
            <div 
              id="feature-dns-card"
              className={`p-6 border transition-all ${
                isDark 
                  ? 'bg-[#141414] border-[#F5F5F0]/10 hover:border-[#E2FF31]' 
                  : 'bg-white border-[#0A0A0A]/10 hover:border-[#0A0A0A]'
              }`}
            >
              <div className="font-mono text-[10px] opacity-40 mb-4 tracking-widest uppercase">
                ENGINE / 03
              </div>
              <h3 className="font-display text-xl tracking-wide uppercase mb-2">
                DNS HYGIENE
              </h3>
              <p className="text-xs opacity-70 leading-relaxed font-light">
                SPF, DKIM, and DMARC enforcement to prevent domain spoofing, dangling CNAMEs, and zone transfer leaks.
              </p>
            </div>

            {/* Card 4: Port Discovery */}
            <div 
              id="feature-port-card"
              className={`p-6 border transition-all ${
                isDark 
                  ? 'bg-[#141414] border-[#F5F5F0]/10 hover:border-[#E2FF31]' 
                  : 'bg-white border-[#0A0A0A]/10 hover:border-[#0A0A0A]'
              }`}
            >
              <div className="font-mono text-[10px] opacity-40 mb-4 tracking-widest uppercase">
                ENGINE / 04
              </div>
              <h3 className="font-display text-xl tracking-wide uppercase mb-2">
                PORT DISCOVERY
              </h3>
              <p className="text-xs opacity-70 leading-relaxed font-light">
                Identification of exposed administrative consoles, raw databases, and unauthenticated RPC sockets.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-12 px-6 sm:px-12 border-t text-xs ${
        isDark ? 'bg-[#080808] border-[#F5F5F0]/10 text-[#F5F5F0]' : 'bg-[#EAEAE5] border-[#0A0A0A]/10 text-[#0A0A0A]'
      }`}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
          <div className="space-y-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.4em] opacity-40 block">
              ARCHITECTURE &amp; PERIMETER
            </span>
            <div className="flex items-center gap-4">
              <span className="font-display text-3xl tracking-wider uppercase">SKYBER</span>
              <span className="text-[10px] font-mono opacity-50 border-l border-inherit pl-3">
                CURATED BY GADA CYBERSECURITY GROUP
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-8 font-mono text-[11px] uppercase tracking-wider opacity-60">
            <button 
              onClick={() => alert('Privacy Policy: All diagnostics run on ephemeral isolated containers.')}
              className="hover:text-[#E2FF31] transition-colors"
            >
              Privacy Policy
            </button>
            <button 
              onClick={() => alert('Terms of Service: Authorized non-intrusive perimeter diagnostics only.')}
              className="hover:text-[#E2FF31] transition-colors"
            >
              Terms of Service
            </button>
            <button 
              onClick={() => alert('Vulnerability Disclosure: security@skyber.internal - PGP Key ID: 0x9B42E1')}
              className="hover:text-[#E2FF31] transition-colors"
            >
              Vulnerability Disclosure
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
