import { PrismaClient } from '@skyber/database';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';

const prisma = new PrismaClient();
const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379');
const queue = new Queue('SCANNER_QUEUE', { connection });

async function main() {
  const targetUrl = 'https://mpgi.edu.in';
  const domain = 'mpgi.edu.in';

  // Ensure Target exists
  let target = await prisma.target.findUnique({
    where: { normalized_domain: domain }
  });

  if (!target) {
    target = await prisma.target.create({
      data: {
        domain,
        normalized_domain: domain
      }
    });
  }

  // Create scan record
  const scan = await prisma.scan.create({
    data: {
      target_id: target.id,
      status: 'QUEUED'
    }
  });

  // Enqueue job
  await queue.add('scan', { scanId: scan.id, url: targetUrl });
  
  console.log(`\n✅ Scan triggered successfully!`);
  console.log(`Scan ID: ${scan.id}`);
  console.log(`View live progress here: http://localhost:3000/scan/${scan.id}\n`);

  process.exit(0);
}

main().catch(console.error);
