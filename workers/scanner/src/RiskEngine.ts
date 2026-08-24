import { PrismaClient } from '@skyber/database';

// Reads all persisted findings from the database for a given scan.
// Calculates a score and grade from the severity distribution.
// This runs AFTER all engines complete — reads from DB, not in-memory state.

export interface RiskAssessment {
  score: number;
  grade: string;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}

const SEVERITY_DEDUCTIONS: Record<string, number> = {
  CRITICAL: 35,
  HIGH: 20,
  MEDIUM: 10,
  LOW: 5,
  INFORMATIONAL: 0,
};

function calculateGrade(score: number): string {
  if (score >= 97) return 'A+';
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

export async function runRiskEngine(
  scanId: string,
  prisma: PrismaClient,
): Promise<RiskAssessment> {
  // Read all persisted findings from DB — crash-safe (not in-memory)
  const scanFindings = await (prisma as any).scanFinding.findMany({
    where: { scan_id: scanId },
    include: { finding: { select: { severity: true } } },
  });

  let score = 100;
  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  for (const sf of scanFindings) {
    const severity = sf.finding?.severity ?? 'INFORMATIONAL';
    const deduction = SEVERITY_DEDUCTIONS[severity] ?? 0;
    score -= deduction;

    switch (severity) {
      case 'CRITICAL': criticalCount++; break;
      case 'HIGH':     highCount++;     break;
      case 'MEDIUM':   mediumCount++;   break;
      case 'LOW':      lowCount++;      break;
    }
  }

  score = Math.max(0, Math.min(100, score));
  const grade = calculateGrade(score);

  return { score, grade, criticalCount, highCount, mediumCount, lowCount };
}
