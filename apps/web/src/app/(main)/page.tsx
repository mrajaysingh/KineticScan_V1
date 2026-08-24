import { ShieldCheck, Activity } from "lucide-react";
import { ScanForm } from "@/components/ScanForm";
import { PrismaClient } from "@skyber/database";
import { getSession } from "@/lib/auth";

const prisma = new PrismaClient();

export const revalidate = 60; // Revalidate the ticker every 60 seconds

export default async function Home() {
  const session = await getSession();
  const isAuthenticated = !!session?.userId;

  const recentScans = await prisma.scan.findMany({
    where: { status: "COMPLETED", score: { not: null } },
    orderBy: { completed_at: "desc" },
    take: 5,
    include: { target: true }
  });

  return (
    <div className="w-full flex flex-col min-h-screen">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 border-b border-white/5 bg-[#050505]">
        <div className="w-full max-w-6xl mx-auto px-6 grid grid-cols-12 gap-8 relative z-10">
          
          <div className="col-span-12 flex flex-col justify-center items-center text-center">
            {/* Top metadata eyebrow */}
            <div className="flex items-center justify-center gap-4 mb-6">
              <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-white/50">
                01. AUTOMATED SURFACE AUDIT
              </span>
              <div className="w-12 h-[1px] bg-white/30"></div>
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 border border-white/20 text-[10px] font-mono tracking-widest uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#9D7AFF] animate-ping" />
                <span className="text-white/80">SYSTEMS LIVE</span>
              </div>
            </div>

            {/* Display Hero Title */}
            <h1 className="font-black text-5xl sm:text-7xl md:text-8xl lg:text-[7vw] leading-[0.88] tracking-tighter uppercase mb-6 text-white text-center">
              ASSESS PERIMETER <br/>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white to-white/40">
                BEFORE EXPLOIT.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="max-w-xl mx-auto text-sm sm:text-base md:text-lg leading-relaxed text-white/60 font-light mb-10 text-center">
              Enterprise-grade perimeter diagnostic engine. Translating complex exposed services, TLS certificates, and CVE misconfigurations into mathematical clarity.
            </p>

            <div className="w-full max-w-2xl mx-auto mb-12 flex justify-center">
              <ScanForm isAuthenticated={isAuthenticated} />
            </div>
            
            {/* Recent Scans Ticker */}
            {recentScans.length > 0 && (
              <div className="flex flex-col items-center justify-center space-y-4 pt-8 border-t border-white/5 w-full opacity-60">
                <div className="flex items-center gap-2 text-xs text-white/40 uppercase tracking-widest font-semibold">
                  <Activity className="w-3.5 h-3.5" /> Recent Global Audits
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
                  {recentScans.map(scan => {
                    const domain = scan.target.domain;
                    const obfuscated = domain.length > 5 ? `${domain.substring(0, 2)}***${domain.substring(domain.length - 3)}` : `*${domain.substring(1)}*`;
                    return (
                      <div key={scan.id} className="flex items-center gap-2 bg-[#111111] px-3 py-1.5 rounded-sm border border-white/5">
                        <span className="text-white/80 font-mono text-xs">{obfuscated}</span>
                        <span className="text-white/20">|</span>
                        <span className={`text-xs font-bold ${scan.score && scan.score > 80 ? 'text-green-400' : scan.score && scan.score > 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {scan.score}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Deterministic Grading Section */}
      <section className="py-16 sm:py-24 border-b border-white/5 bg-[#0A0A0A]">
        <div className="w-full max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4 border-b border-white/5 pb-6">
            <div>
              <span className="text-[10px] font-mono tracking-[0.3em] uppercase text-white/40 block mb-1">
                02. SCORING MATRIX
              </span>
              <h2 className="font-black text-3xl sm:text-4xl tracking-tight uppercase text-white">
                DETERMINISTIC GRADING
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/60 max-w-md font-light">
              Rigorous mathematical translation of multi-vector CVE vectors into actionable enterprise posture indices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Grade A Card */}
            <div className="p-8 flex flex-col justify-between transition-all group bg-[#111111] border border-white/5 hover:border-[#9D7AFF]/50">
              <div>
                <div className="flex items-start justify-between mb-6">
                  <span className="font-mono text-xs tracking-widest text-white/40">INDEX / 01</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase border border-green-400/40 text-green-400 bg-green-400/10">PASSED</span>
                </div>
                <div className="font-black text-6xl tracking-tighter mb-3 text-white">GRADE A</div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-2 text-white/90">SECURE & COMPLIANT</h3>
                <p className="text-xs text-white/60 leading-relaxed font-light">
                  Infrastructure demonstrates robust protection mechanisms. TLS is perfectly configured, HTTP headers enforce strict policies, and no critical CVEs are exposed.
                </p>
              </div>
            </div>

            {/* Grade C Card */}
            <div className="p-8 flex flex-col justify-between transition-all group bg-[#111111] border border-white/5 hover:border-yellow-400/50">
              <div>
                <div className="flex items-start justify-between mb-6">
                  <span className="font-mono text-xs tracking-widest text-white/40">INDEX / 02</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase border border-yellow-400/40 text-yellow-400 bg-yellow-400/10">WARNING</span>
                </div>
                <div className="font-black text-6xl tracking-tighter mb-3 text-white">GRADE C</div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-2 text-white/90">EXPOSED VECTORS</h3>
                <p className="text-xs text-white/60 leading-relaxed font-light">
                  Moderate vulnerabilities detected. Missing critical security headers or outdated TLS protocols exposing the perimeter to potential downgrade attacks.
                </p>
              </div>
            </div>

            {/* Grade F Card */}
            <div className="p-8 flex flex-col justify-between transition-all group bg-[#111111] border border-red-500/50 hover:border-red-400">
              <div>
                <div className="flex items-start justify-between mb-6">
                  <span className="font-mono text-xs tracking-widest text-red-400/70">INDEX / 03</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono tracking-widest uppercase border border-red-500 text-red-400 bg-red-500/20 animate-pulse">CRITICAL</span>
                </div>
                <div className="font-black text-6xl tracking-tighter mb-3 text-red-500">GRADE F</div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-2 text-red-400">IMMEDIATE ACTION REQUIRED</h3>
                <p className="text-xs text-white/60 leading-relaxed font-light">
                  Severe architectural flaws. Known exploited CVEs, exposed database ports, or completely invalid TLS chain. Immediate remediation necessary.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
