import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function PageHero({ 
  title, 
  description, 
  breadcrumbs 
}: { 
  title: string, 
  description?: string,
  breadcrumbs: { label: string; href: string }[]
}) {
  return (
    <div className="w-full relative py-16 md:py-24 flex flex-col items-center justify-center text-center overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[300px] bg-white/[0.02] blur-[100px] rounded-[100%]" />
      </div>
      
      <div className="relative z-10 w-full max-w-4xl px-6 space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center justify-center space-x-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          {breadcrumbs.map((crumb, idx) => (
            <div key={idx} className="flex items-center space-x-2">
              <ChevronRight className="w-4 h-4 text-white/20" />
              {idx === breadcrumbs.length - 1 ? (
                <span className="text-white font-medium">{crumb.label}</span>
              ) : (
                <Link href={crumb.href} className="hover:text-white transition-colors">
                  {crumb.label}
                </Link>
              )}
            </div>
          ))}
        </nav>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
          {title}
        </h1>
        {description && (
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
