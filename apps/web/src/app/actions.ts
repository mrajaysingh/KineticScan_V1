"use server";

import { Queue } from "bullmq";
import { PrismaClient } from "@skyber/database";
import { redirect } from "next/navigation";
import IORedis from "ioredis";

import { getSession, deleteSession } from "@/lib/auth";
import { headers, cookies } from "next/headers";
import crypto from "crypto";

// In a real production app, these instances should be cached globally 
// to prevent exhaustion during hot reloads in dev mode.
const prisma = new PrismaClient();
const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
const scannerQueue = new Queue("SCANNER_QUEUE", { connection });

export async function logoutAction() {
  deleteSession();
  redirect("/");
}

export async function initializeScan(formData: FormData) {
  const url = formData.get("url")?.toString();
  const rawMode = formData.get("mode")?.toString();
  // Beast Mode: only ACTIVE if explicitly passed AND user is authenticated
  const session = await getSession();
  const userId = session?.userId as string | undefined;
  const scanMode = rawMode === "ACTIVE" && userId ? "ACTIVE" : "PASSIVE";

  if (!url) throw new Error("URL is required");

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch (e) {
    throw new Error("Invalid URL format");
  }

  // Track IP and Device ID for anonymous users
  const ip = headers().get("x-forwarded-for") || "unknown";
  
  const cookieStore = cookies();
  let deviceId = cookieStore.get("skyber_device_id")?.value;
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    // Set cookie for 1 year
    cookieStore.set("skyber_device_id", deviceId, { maxAge: 60 * 60 * 24 * 365, httpOnly: true });
  }

  // Check daily limit (2 scans per day max)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const priorScans = await prisma.scan.count({
    where: {
      started_at: { gte: today },
      ...(userId
        ? { user_id: userId }
        : {
            OR: [
              { device_id: deviceId },
              ...(ip && !['unknown', '::1', '127.0.0.1'].includes(ip) ? [{ session_ip: ip }] : [])
            ]
          }
      )
    }
  });

  const disableLimit = process.env.DISABLE_SCAN_LIMIT === "true";
  const limit = userId ? 7 : 2;

  if (!disableLimit && priorScans >= limit) {
    redirect("/pricing?limit_reached=true");
  }

  const domain = parsedUrl.hostname;

  const target = await prisma.target.upsert({
    where: { normalized_domain: domain },
    update: {},
    create: {
      domain: domain,
      normalized_domain: domain,
    },
  });

  const scan = await prisma.scan.create({
    data: {
      target_id: target.id,
      user_id: userId || null,
      session_ip: userId ? null : ip,
      device_id: deviceId,
      status: "QUEUED",
      scan_mode: scanMode,
    },
  });

  await scannerQueue.add("scan", {
    scanId: scan.id,
    url: parsedUrl.href,
    mode: scanMode,
  });

  redirect(`/scan/${scan.id}`);
}
