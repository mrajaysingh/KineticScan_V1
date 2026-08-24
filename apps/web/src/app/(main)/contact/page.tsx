import PageHero from "@/components/PageHero";

export default function ContactPage() {
  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-700 pb-24">
      <PageHero 
        title="Contact Us" 
        description="Have questions about our enterprise plans, need support, or want to report a false positive? Our team is here to help."
        breadcrumbs={[{ label: "Contact", href: "/contact" }]}
      />
      <div className="w-full max-w-2xl px-6 mt-8">
        <div className="glass-card p-8 md:p-12 text-center">
          <p className="text-lg text-foreground font-medium">Email: support@kineticscan.com</p>
          <p className="text-muted-foreground mt-4 text-sm">We typically respond within 24 hours.</p>
        </div>
      </div>
    </div>
  );
}
