const { Queue } = require('bullmq');
const { PrismaClient } = require('@skyber/database');

async function testWorker() {
  const prisma = new PrismaClient();
  const queue = new Queue('SCANNER_QUEUE', {
    connection: {
      host: 'localhost',
      port: 6379
    }
  });

  try {
    const target = await prisma.target.upsert({
      where: { normalized_domain: 'example.com' },
      update: {},
      create: {
        domain: 'example.com',
        normalized_domain: 'example.com'
      }
    });

    const scan = await prisma.scan.create({
      data: {
        target_id: target.id,
        status: 'PENDING'
      }
    });
    console.log('Created Scan in DB:', scan.id);

    await queue.add('scan', {
      scanId: scan.id,
      url: 'https://example.com'
    });
    console.log('Added job to SCANNER_QUEUE');

  } catch (err) {
    console.error('Error queuing test job:', err);
  } finally {
    await queue.close();
    await prisma.$disconnect();
  }
}

testWorker();
