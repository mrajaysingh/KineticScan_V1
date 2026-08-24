import Link from "next/link";
import Image from "next/image";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardSidebar } from "@/components/DashboardSidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.userId) {
    redirect("/login");
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#050505] text-white">
      {/* Dashboard Top Header */}
      <header className="sticky top-0 z-50 w-full bg-[#111111] border-b border-white/10 px-6 py-3 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center">
          <div className="relative w-[166px] h-[41px]">
            <Image 
              src="/assets/logo.svg" 
              alt="Skyber Logo" 
              fill 
              className="object-contain object-left"
              priority
            />
          </div>
        </Link>
        
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-[#9D7AFF]/20 border border-[#9D7AFF]/50 flex items-center justify-center text-[#9D7AFF] font-bold text-sm">
            US
          </div>
          <form action={logoutAction}>
            <Button variant="ghost" size="icon" className="text-white/50 hover:text-white hover:bg-white/5 rounded-full" title="Logout">
              <LogOut className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden h-[calc(100vh-57px)]">
        {/* Left Sidebar */}
        <DashboardSidebar />
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10">
          {children}
        </main>
      </div>
    </div>
  );
}
