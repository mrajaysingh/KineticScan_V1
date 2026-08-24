const { PrismaClient } = require('@skyber/database');

async function check() {
  const prisma = new PrismaClient();
  const scan = await prisma.scan.findFirst({
    where: { target: { domain: 'example.com' } },
    include: { findings: { include: { finding: true } } },
    orderBy: { started_at: 'desc' }
  });

  if (!scan) {
     console.log('Scan not found in DB? (Looking by related Target?)');
     const targets = await prisma.target.findMany({ include: { scans: { include: { findings: { include: { finding: true } } } } } });
     console.log(JSON.stringify(targets, null, 2));
  } else {
     console.log(JSON.stringify(scan, null, 2));
  }

  await prisma.$disconnect();
}

check();
