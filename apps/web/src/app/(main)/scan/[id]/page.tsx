import { PrismaClient } from "@skyber/database";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { ActiveScanView } from "@/components/ActiveScanView";
import { AuditReportView } from "@/components/AuditReportView";

const prisma = new PrismaClient();

export const revalidate = 0;

const TERMINAL_STATUSES = ['COMPLETED', 'FAILED', 'CANCELLED'];

export default async function ScanPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const session = await getSession();
  const isAuthenticated = !!session?.userId;

  const scan = await prisma.scan.findUnique({
    where: { id },
    include: {
      target: true,
      findings: {
        include: { finding: true },
      },
    },
  });

  if (!scan) return notFound();

  const isScanning = !TERMINAL_STATUSES.includes(scan.status);

  if (isScanning) {
    // Fetch initial DB state for the ActiveScanView so it survives page refresh
    const [engineStatuses, recentLogs] = await Promise.all([
      (prisma as any).scanEngineStatus.findMany({
        where: { scan_id: id },
        orderBy: { engine_code: 'asc' },
      }),
      (prisma as any).scanLog.findMany({
        where: { scan_id: id },
        orderBy: { sequence: 'asc' },
        take: 200,
      }),
    ]);

    return (
      <div className="w-full min-h-screen bg-[#050505] pt-8 px-6 pb-20">
        <ActiveScanView
          scanId={id}
          target={scan.target.domain}
          initialEngineStatuses={engineStatuses}
          initialLogs={recentLogs}
          scanMode={(scan as any).scan_mode || 'PASSIVE'}
        />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[#050505] pt-8 px-6 pb-20">
      <AuditReportView
        scanId={scan.id}
        targetDomain={scan.target.domain}
        generatedAt={scan.completed_at?.toISOString() || scan.started_at.toISOString()}
        score={scan.score || 0}
        grade={scan.grade || 'N/A'}
        findings={scan.findings}
        isAuthenticated={isAuthenticated}
        scannerVersion={(scan.snapshot as any)?.scannerVersion}
        rulesetVersion={(scan.snapshot as any)?.rulesetVersion}
        scanStatus={scan.status}
        scanMode={(scan as any).scan_mode || 'PASSIVE'}
      />
    </div>
  );
}
