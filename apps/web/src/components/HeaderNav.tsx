"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function HeaderNav() {
  const pathname = usePathname();

  const links = [
    { name: "Home", href: "/" },
    { name: "Pricing", href: "/pricing" },
    { name: "About Us", href: "/about" },
    { name: "Policies", href: "/policies" },
    { name: "FAQ", href: "/faq" },
  ];

  return (
    <nav className="hidden md:flex items-center gap-8">
      {links.map((link) => {
        const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
        
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`relative text-sm font-medium transition-colors group ${
              isActive ? "text-white" : "text-white/70 hover:text-white"
            }`}
          >
            {link.name}
            {/* Smooth Underline Effect */}
            <span 
              className={`absolute left-0 -bottom-1 h-[2px] w-full bg-[#9D7AFF] transition-transform duration-300 origin-left ${
                isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
              }`} 
            />
          </Link>
        );
      })}
    </nav>
  );
}
