import PageHero from "@/components/PageHero";

export default function PricingPage() {
  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-700 pb-24">
      <PageHero 
        title="Transparent Pricing" 
        description="Enterprise-grade auditing without the enterprise price tag. Sign up today to unlock detailed vulnerability reports, unlimited scans, and PDF exports."
        breadcrumbs={[{ label: "Pricing", href: "/pricing" }]}
      />
      <div className="w-full max-w-4xl px-6 mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-card p-8 border-white/10 text-left">
            <h3 className="text-xl font-bold">Free Tier</h3>
            <p className="text-2xl font-semibold mt-2">$0</p>
            <ul className="mt-6 space-y-3 text-muted-foreground">
              <li>• 2 Daily Free Scans (7 if Logged In)</li>
              <li>• Top-level Security Score</li>
              <li>• Basic Status Check</li>
            </ul>
          </div>
          <div className="glass-card p-8 border-white/10 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-white text-black text-xs font-bold px-3 py-1 rounded-bl-lg">POPULAR</div>
            <h3 className="text-xl font-bold">Pro Audit</h3>
            <p className="text-2xl font-semibold mt-2">$49<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
            <ul className="mt-6 space-y-3 text-muted-foreground">
              <li>• Unlimited Scans</li>
              <li>• Full Detailed Vulnerability Findings</li>
              <li>• Export to PDF</li>
              <li>• API Access</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
