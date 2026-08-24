"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, History, Settings, ShieldCheck } from "lucide-react";

export function DashboardSidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Scan History", href: "/dashboard/history", icon: History },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <aside className="w-64 flex-shrink-0 border-r border-white/10 bg-[#050505] hidden md:flex flex-col">
      <div className="flex-1 py-6 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                isActive 
                  ? "bg-[#9D7AFF]/10 text-[#9D7AFF] font-medium" 
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </div>
      
      <div className="p-4 border-t border-white/10">
        <div className="bg-[#111111] border border-white/10 rounded-md p-4 text-center">
          <ShieldCheck className="w-6 h-6 text-[#9D7AFF] mx-auto mb-2" />
          <h4 className="text-sm font-bold text-white mb-1">Pro Plan</h4>
          <p className="text-xs text-white/50 mb-3">Unlimited Scans Active</p>
          <button className="text-[10px] uppercase tracking-widest font-bold text-[#9D7AFF] hover:text-white transition-colors">
            Manage Billing
          </button>
        </div>
      </div>
    </aside>
  );
}
