import PageHero from "@/components/PageHero";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  {
    question: "What exactly does KineticScan audit?",
    answer: "KineticScan performs a comprehensive infrastructure audit. It analyzes DNS configurations (A, AAAA, MX, TXT, DMARC, SPF), validates TLS handshakes and certificate hygiene, inspects HTTP security headers, and cross-references technologies against the OSV (Open Source Vulnerabilities) and NVD databases."
  },
  {
    question: "Is this a penetration testing tool?",
    answer: "No. KineticScan is a defensive security posture auditing tool. It is designed to verify configuration hygiene and known vulnerabilities. It does not perform active exploitation, brute-forcing, or disruptive penetration testing."
  },
  {
    question: "Can I scan any domain?",
    answer: "You should only scan domains and infrastructure that you own or have explicit authorization to audit. Scanning unauthorized targets is a violation of our Terms of Service."
  },
  {
    question: "How accurate is the vulnerability database?",
    answer: "We pull live, real-time data from Google's OSV API and the National Vulnerability Database (NVD). If a technology fingerprint matches a known CVE, it will be accurately reflected in your report."
  },
  {
    question: "What do I get in the Pro Tier?",
    answer: "The Pro tier unlocks unlimited scanning, full access to detailed vulnerability descriptions, actionable remediation recommendations, and the ability to export high-quality A4 PDF reports for compliance and auditing purposes."
  }
];

export default function FAQPage() {
  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-700 pb-24">
      <PageHero 
        title="Frequently Asked Questions" 
        description="Everything you need to know about the product and billing."
        breadcrumbs={[{ label: "FAQ", href: "/faq" }]}
      />

      <div className="w-full max-w-3xl px-6 mt-8">
        <div className="glass-card p-6 md:p-10">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-white/10">
                <AccordionTrigger className="text-left text-lg font-medium hover:text-white/80">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
