import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="print:hidden w-full border-t border-white/5 bg-[#050505] pt-20 pb-10 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-12 md:gap-8 border-b border-white/5 pb-16">
        
        {/* Brand */}
        <div className="col-span-1 md:col-span-2 space-y-6">
          <div className="relative w-40 h-10 opacity-80">
            <Image src="/assets/logo.svg" alt="KineticScan Logo" fill className="object-contain object-left" />
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed pr-4 max-w-sm">
            Automated, enterprise-grade vulnerability scanning and web infrastructure auditing for modern engineering teams.
          </p>
          <div className="pt-4 flex flex-col gap-2">
            <p className="text-xs font-semibold text-white/60 uppercase tracking-wider">Powered By</p>
            <Link href="https://skyber.dev/" target="_blank" className="flex items-center gap-3 opacity-70 hover:opacity-100 transition-opacity">
              <div className="relative w-24 h-6">
                <Image src="/assets/skyber-logo.svg" alt="Skyber Technologies" fill className="object-contain object-left" />
              </div>
              <span className="text-sm font-medium text-white">Skyber Technologies</span>
            </Link>
          </div>
        </div>

        {/* Product Links */}
        <div className="flex flex-col space-y-4">
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Product</h4>
          <Link href="/" className="text-sm text-muted-foreground hover:text-white transition-colors">Scanner</Link>
          <Link href="/pricing" className="text-sm text-muted-foreground hover:text-white transition-colors">Pricing</Link>
          <Link href="/faq" className="text-sm text-muted-foreground hover:text-white transition-colors">FAQ</Link>
        </div>

        {/* Company Links */}
        <div className="flex flex-col space-y-4">
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Company</h4>
          <Link href="/about" className="text-sm text-muted-foreground hover:text-white transition-colors">About Us</Link>
          <Link href="/founder" className="text-sm text-muted-foreground hover:text-white transition-colors">Founder</Link>
          <Link href="/contact" className="text-sm text-muted-foreground hover:text-white transition-colors">Contact</Link>
        </div>

        {/* Legal Links */}
        <div className="flex flex-col space-y-4">
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Legal</h4>
          <Link href="/policies" className="text-sm text-muted-foreground hover:text-white transition-colors">Policy Hub</Link>
          <Link href="/policies/privacy-policy" className="text-sm text-muted-foreground hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="/policies/terms-of-service" className="text-sm text-muted-foreground hover:text-white transition-colors">Terms of Service</Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} KineticScan, a Skyber Technologies Product. All rights reserved.
        </p>
        <div className="flex gap-4">
          <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:bg-white/10 hover:text-white transition-colors">in</a>
          <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:bg-white/10 hover:text-white transition-colors">x</a>
        </div>
      </div>
    </footer>
  );
}
