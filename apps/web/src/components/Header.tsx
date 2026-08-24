import Link from "next/link";
import Image from "next/image";
import { getSession } from "@/lib/auth";
import { Button } from "./ui/button";

import { PrismaClient } from "@skyber/database";
import { headers, cookies } from "next/headers";
import { logoutAction } from "@/app/actions";
import { HeaderNav } from "./HeaderNav";

const prisma = new PrismaClient();

export default async function Header() {
  const session = await getSession();
  const isAuthenticated = !!session?.userId;
  
  const ip = headers().get("x-forwarded-for") || "unknown";
  
  const cookieStore = cookies();
  const deviceId = cookieStore.get("skyber_device_id")?.value;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const limit = isAuthenticated ? 7 : 2;

  const priorScans = await prisma.scan.count({
    where: {
      started_at: { gte: today },
      ...(session?.userId
        ? { user_id: session.userId }
        : {
            OR: [
              ...(deviceId ? [{ device_id: deviceId }] : []),
              ...(ip && !['unknown', '::1', '127.0.0.1'].includes(ip) ? [{ session_ip: ip }] : [])
            ]
          }
      )
    }
  });

  return (
    <header className="print:hidden sticky top-0 z-50 w-full bg-[#050505]/90 backdrop-blur-md border-b border-white/10 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo Section */}
        <Link href="/" className="flex items-center group">
          <div className="relative w-52 h-[52px] transition-transform duration-300 group-hover:scale-105">
            <Image 
              src="/assets/logo.svg" 
              alt="Skyber Logo" 
              fill 
              className="object-contain object-left"
              priority
            />
          </div>
        </Link>

        {/* Navigation Links */}
        <HeaderNav />

        {/* Auth Actions */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center">
             <div className="bg-white/10 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/10">
               {process.env.DISABLE_SCAN_LIMIT === "true" 
                 ? "Unlimited Scans (Testing)" 
                 : `${priorScans} / ${limit} Free Scans Used`}
             </div>
          </div>
          {isAuthenticated ? (
            <>
              <Link href="/dashboard">
                <Button variant="outline" className="bg-white/5 border-white/10 hover:bg-white/10 hidden sm:inline-flex">
                  Dashboard
                </Button>
              </Link>
              <form action={logoutAction}>
                <Button variant="ghost" className="text-white/70 hover:text-white hidden sm:inline-flex">
                  Logout
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-white/70 hover:text-white transition-colors hidden sm:block">
                Login
              </Link>
              <Link href="/signup">
                <Button className="bg-white text-black hover:bg-white/90 shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)] transition-all">
                  Sign Up Free
                </Button>
              </Link>
            </>
          )}
        </div>
        
      </div>
    </header>
  );
}
