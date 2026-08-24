import { NextRequest } from 'next/server';
import { PrismaClient } from '@skyber/database';
import IORedis from 'ioredis';

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient();

function getRedis(): IORedis {
  return new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
    lazyConnect: true,
  });
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const scanId = params.id;
  // EventSource doesn't support custom headers, so we pass lastSeq as query param
  // The native Last-Event-ID header is also checked for standard reconnection support
  const lastSeqParam = req.nextUrl.searchParams.get('lastSeq');
  const lastEventIdHeader = req.headers.get('Last-Event-ID');
  const lastSequence = parseInt(lastSeqParam ?? lastEventIdHeader ?? '0', 10) || 0;

  // Verify scan exists
  const scan = await prisma.scan.findUnique({
    where: { id: scanId },
    select: { id: true, status: true },
  });

  if (!scan) {
    return new Response('Scan not found', { status: 404 });
  }

  // If scan is already terminal, send a single complete event and close
  const terminalStatuses = ['COMPLETED', 'FAILED', 'CANCELLED'];
  if (terminalStatuses.includes(scan.status)) {
    const body = `event: complete\ndata: ${JSON.stringify({ status: scan.status })}\n\n`;
    return new Response(body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  }

  // ── SSE Stream ───────────────────────────────────────────────────────────────
  // CRITICAL ORDER (Fix #4 — atomic catch-up):
  // 1. Subscribe to Redis FIRST (begin buffering)
  // 2. Replay DB events from lastSequence
  // 3. Only then start processing buffered Redis events
  // This eliminates the gap where an event could be missed between DB replay and Redis subscribe.

  const redisSubscriber = getRedis();
  redisSubscriber.on('error', () => { /* ignore socket errors on disconnect */ });
  const channel = `scan:${scanId}`;
  const bufferedRedisMessages: string[] = [];
  let isReplaying = true;

  // Step 1: Subscribe and buffer incoming messages
  await redisSubscriber.subscribe(channel);
  redisSubscriber.on('message', (_ch: string, msg: string) => {
    if (isReplaying) {
      bufferedRedisMessages.push(msg);
    }
    // When not replaying, messages are sent via the stream controller directly
  });

  const encoder = new TextEncoder();
  let isClosed = false;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (eventType: string, data: unknown, sequence?: number) => {
        if (isClosed) return;
        const idPart = sequence != null ? `id: ${sequence}\n` : '';
        const payload = `${idPart}event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;
        try {
          controller.enqueue(encoder.encode(payload));
        } catch (_) {
          isClosed = true;
        }
      };

      const closeStream = async () => {
        isClosed = true;
        await redisSubscriber.unsubscribe(channel).catch(() => {});
        await redisSubscriber.quit().catch(() => {});
        try { controller.close(); } catch (_) {}
      };

      try {
        // ── Step 2: Replay DB logs since lastSequence ─────────────────────────
        const missedLogs = await prisma.scanLog.findMany({
          where: { scan_id: scanId, sequence: { gt: lastSequence } },
          orderBy: { sequence: 'asc' },
          take: 500, // Safety cap
        });

        for (const log of missedLogs) {
          send('log', {
            sequence: log.sequence,
            engine: log.engine,
            level: log.level,
            event_type: log.event_type,
            message: log.message,
            metadata: log.metadata,
          }, log.sequence);
        }

        // Also replay current engine statuses
        const engineStatuses = await (prisma as any).scanEngineStatus.findMany({
          where: { scan_id: scanId },
        });
        for (const es of engineStatuses) {
          send('engine_update', {
            engine_code: es.engine_code,
            status: es.status,
            skip_reason: es.skip_reason,
            finding_count: es.finding_count,
            started_at: es.started_at,
            completed_at: es.completed_at,
          });
        }

        // ── Step 3: Stop buffering, flush buffered Redis messages, go live ─────
        isReplaying = false;

        for (const msg of bufferedRedisMessages) {
          if (isClosed) break;
          try {
            const event = JSON.parse(msg) as { type: string; data: unknown };
            send(event.type, event.data);
            if (event.type === 'complete' || event.type === 'cancelled') {
              await closeStream();
              return;
            }
          } catch (_) {}
        }
        bufferedRedisMessages.length = 0; // Clear buffer

        // ── Step 4: Live Redis event forwarding ───────────────────────────────
        redisSubscriber.on('message', async (_ch: string, msg: string) => {
          if (isReplaying || isClosed) return; // Already handled above while replaying
          try {
            const event = JSON.parse(msg) as { type: string; data: unknown };
            send(event.type, event.data);
            if (event.type === 'complete' || event.type === 'cancelled') {
              await closeStream();
            }
          } catch (_) {}
        });

        // ── Keepalive ping every 20 seconds ───────────────────────────────────
        const keepalive = setInterval(() => {
          if (isClosed) { clearInterval(keepalive); return; }
          try {
            controller.enqueue(encoder.encode(': keepalive\n\n'));
          } catch (_) {
            clearInterval(keepalive);
          }
        }, 20_000);

      } catch (err) {
        console.error('[SSE] Stream error:', err);
        await closeStream();
      }
    },

    cancel() {
      isClosed = true;
      redisSubscriber.unsubscribe(channel).catch(() => {});
      redisSubscriber.quit().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no', // Disable nginx buffering
    },
  });
}
