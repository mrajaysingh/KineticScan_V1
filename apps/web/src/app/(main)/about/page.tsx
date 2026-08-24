import PageHero from "@/components/PageHero";

export default function AboutPage() {
  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-700 pb-24">
      <PageHero 
        title="About KineticScan" 
        breadcrumbs={[{ label: "About Us", href: "/about" }]}
      />
      <div className="w-full max-w-4xl text-center px-6 mt-8">
        <p className="text-lg text-muted-foreground leading-relaxed glass-card p-8 md:p-12">
          We are a team of security engineers dedicated to democratizing enterprise-grade infrastructure auditing. 
          KineticScan was built to seamlessly analyze DNS, TLS, HTTP protections, and known vulnerabilities 
          in a fully automated, scalable manner.
        </p>
      </div>
    </div>
  );
}
