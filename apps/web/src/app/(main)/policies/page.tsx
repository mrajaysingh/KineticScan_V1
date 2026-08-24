import PageHero from "@/components/PageHero";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldCheck, FileText, Lock, Cookie } from "lucide-react";

const policies = [
  {
    title: "Privacy Policy",
    slug: "privacy-policy",
    description: "Learn how we handle, process, and protect your data.",
    icon: <Lock className="w-6 h-6 text-white" />
  },
  {
    title: "Terms of Service",
    slug: "terms-of-service",
    description: "The rules and regulations for using KineticScan.",
    icon: <FileText className="w-6 h-6 text-white" />
  },
  {
    title: "Data Security",
    slug: "data-security",
    description: "Our enterprise-grade security standards and compliance.",
    icon: <ShieldCheck className="w-6 h-6 text-white" />
  },
  {
    title: "Cookie Policy",
    slug: "cookie-policy",
    description: "Information about how we use cookies and tracking.",
    icon: <Cookie className="w-6 h-6 text-white" />
  }
];

export default function PolicyHub() {
  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-700">
      <PageHero 
        title="Policy Hub" 
        description="Everything you need to know about how we operate, secure your data, and protect your privacy."
        breadcrumbs={[{ label: "Policies", href: "/policies" }]}
      />

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 pb-24 px-6">
        {policies.map((policy) => (
          <Link key={policy.slug} href={`/policies/${policy.slug}`}>
            <Card className="glass-card hover:bg-white/5 transition-colors cursor-pointer h-full">
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center">
                  {policy.icon}
                </div>
                <div>
                  <CardTitle>{policy.title}</CardTitle>
                  <CardDescription className="mt-1">{policy.description}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
