import { PrismaClient } from "@skyber/database";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, AlertCircle, CheckCircle2, ShieldCheck, Clock, ExternalLink } from "lucide-react";
import { ScanForm } from "@/components/ScanForm";

const prisma = new PrismaClient();

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.userId) redirect("/login");

  const scans = await prisma.scan.findMany({
    where: { user_id: session.userId },
    orderBy: { started_at: "desc" },
    include: { target: true }
  });

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      
      {/* Welcome / Quick Scan Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white mb-2">Overview</h1>
          <p className="text-white/50 text-sm font-light">Monitor and initiate enterprise security audits.</p>
        </div>
        <div className="w-full md:w-[400px]">
          <ScanForm isAuthenticated={true} />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#111111] border border-white/10 p-5 rounded-md flex items-center justify-between">
          <div>
            <p className="text-xs text-white/50 uppercase tracking-widest font-mono mb-1">Total Audits</p>
            <p className="text-3xl font-bold text-white">{scans.length}</p>
          </div>
          <ShieldCheck className="w-8 h-8 text-[#9D7AFF]/50" />
        </div>
        
        <div className="bg-[#111111] border border-white/10 p-5 rounded-md flex items-center justify-between">
          <div>
            <p className="text-xs text-white/50 uppercase tracking-widest font-mono mb-1">Avg Score</p>
            <p className="text-3xl font-bold text-white">
              {scans.length > 0 
                ? Math.round(scans.reduce((acc, s) => acc + (s.score || 0), 0) / scans.filter(s => s.score !== null).length || 0)
                : "--"}
            </p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-green-400/50" />
        </div>

        <div className="bg-[#111111] border border-white/10 p-5 rounded-md flex items-center justify-between">
          <div>
            <p className="text-xs text-white/50 uppercase tracking-widest font-mono mb-1">Failed Scans</p>
            <p className="text-3xl font-bold text-red-400">
              {scans.filter(s => s.status === "FAILED").length}
            </p>
          </div>
          <AlertCircle className="w-8 h-8 text-red-400/50" />
        </div>
      </div>

      {/* History Table */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4 uppercase tracking-wider">Recent Activity</h2>
        
        {scans.length === 0 ? (
          <div className="bg-[#111111] border border-white/10 rounded-md p-12 text-center flex flex-col items-center">
            <Clock className="w-8 h-8 text-white/20 mb-3" />
            <p className="text-white/60 text-sm">No security audits initiated yet.</p>
          </div>
        ) : (
          <div className="bg-[#111111] border border-white/10 rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-[#1a1a1a] border-b border-white/10 text-xs uppercase tracking-wider text-white/50">
                  <tr>
                    <th className="px-6 py-4 font-medium">Target</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Score</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {scans.map((scan) => (
                    <tr key={scan.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="px-6 py-4 font-mono text-white/90">
                        {scan.target.domain}
                      </td>
                      <td className="px-6 py-4">
                        {scan.status === "COMPLETED" ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-green-400/10 text-green-400 text-xs font-medium border border-green-400/20">
                            <CheckCircle2 className="w-3 h-3" /> COMPLETED
                          </span>
                        ) : scan.status === "FAILED" ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-red-400/10 text-red-400 text-xs font-medium border border-red-400/20">
                            <AlertCircle className="w-3 h-3" /> FAILED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#9D7AFF]/10 text-[#9D7AFF] text-xs font-medium border border-[#9D7AFF]/20">
                            <Clock className="w-3 h-3 animate-spin" /> PENDING
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {scan.score !== null ? (
                          <span className={`font-bold ${scan.score >= 80 ? 'text-green-400' : scan.score >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {scan.score}
                          </span>
                        ) : (
                          <span className="text-white/30">--</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-white/50 text-xs font-mono">
                        {new Date(scan.started_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link 
                          href={`/scan/${scan.id}`}
                          className="inline-flex items-center justify-center p-2 rounded-md hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                          title="View Report"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
