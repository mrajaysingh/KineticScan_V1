import PageHero from "@/components/PageHero";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function FounderPage() {
  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-700 pb-24">
      <PageHero 
        title="Meet Our Founder" 
        description="The visionary behind KineticScan and Skyber Technologies."
        breadcrumbs={[{ label: "Founder", href: "/founder" }]}
      />

      <div className="w-full max-w-4xl px-6 mt-8">
        <Card className="glass-card overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="relative h-[400px] md:h-auto w-full">
              <Image 
                src="/assets/founder.jpg" 
                alt="Ajay Singh - Founder" 
                fill 
                className="object-cover object-center grayscale hover:grayscale-0 transition-all duration-700"
              />
            </div>
            <CardContent className="p-8 md:p-12 flex flex-col justify-center space-y-6 bg-background/50">
              <div>
                <Badge variant="outline" className="mb-4 bg-white/5 border-white/10">Founder & CEO</Badge>
                <h2 className="text-3xl font-bold">Ajay Singh</h2>
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">Founder of</span>
                  <div className="relative w-24 h-6">
                    <Image src="/assets/skyber-logo.svg" alt="Skyber Technologies" fill className="object-contain object-left" />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Ajay founded Skyber Technologies with a singular mission: to democratize enterprise-grade infrastructure security. 
                </p>
                <p>
                  Recognizing the growing complexity of modern web architectures, he spearheaded the development of KineticScan—a platform designed to automate the arduous process of DNS, TLS, and HTTP vulnerability auditing.
                </p>
                <p>
                  Under his leadership, Skyber Technologies continues to build resilient, developer-first security tools that protect digital ecosystems globally.
                </p>
              </div>

              <div className="pt-4 border-t border-white/10">
                <a href="https://skyber.dev/" target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-white hover:underline flex items-center gap-2">
                  Visit Skyber Technologies
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </a>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>
    </div>
  );
}
