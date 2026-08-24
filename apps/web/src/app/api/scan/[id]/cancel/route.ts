import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@skyber/database';
import { getSession } from '@/lib/auth';

const prisma = new PrismaClient();

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const scanId = params.id;
  const session = await getSession();

  const scan = await prisma.scan.findUnique({
    where: { id: scanId },
    select: { id: true, status: true, user_id: true },
  });

  if (!scan) {
    return NextResponse.json({ error: 'Scan not found' }, { status: 404 });
  }

  // Only the owner can cancel (or allow if no owner — anonymous scan)
  if (scan.user_id && scan.user_id !== session?.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const cancellableStatuses = ['QUEUED', 'INITIALIZING', 'RUNNING'];
  if (!cancellableStatuses.includes(scan.status)) {
    return NextResponse.json(
      { error: `Cannot cancel scan in status: ${scan.status}` },
      { status: 422 }
    );
  }

  await prisma.scan.update({
    where: { id: scanId },
    data: { status: 'CANCEL_REQUESTED' },
  });

  return NextResponse.json({ success: true, status: 'CANCEL_REQUESTED' }, { status: 202 });
}
