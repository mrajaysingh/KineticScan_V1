const { PrismaClient } = require('./packages/database/node_modules/@prisma/client');
const prisma = new PrismaClient();

async function reset() {
  const count = await prisma.scan.updateMany({
    where: {
      status: { in: ['PENDING', 'RUNNING'] }
    },
    data: {
      status: 'FAILED',
      score: 0
    }
  });
  console.log(`Reset ${count.count} stuck scans to FAILED.`);
  process.exit(0);
}
reset();
