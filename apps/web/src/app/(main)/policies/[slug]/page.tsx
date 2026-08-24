import PageHero from "@/components/PageHero";
import Link from "next/link";
import { notFound } from "next/navigation";

const policyData: Record<string, { title: string, content: string }> = {
  "privacy-policy": {
    title: "Privacy Policy",
    content: `
## 1. Information We Collect
We collect information you provide directly to us when you create an account, initiate a vulnerability scan, or communicate with our support team. This includes your email address, target domain URLs, and IP address.

## 2. How We Use Your Information
We use the information we collect to:
- Provide, maintain, and improve our services
- Process transactions and send related information
- Analyze and monitor usage trends

## 3. Data Storage and Security
KineticScan employs enterprise-grade encryption (AES-256) for data at rest and TLS 1.3 for data in transit. We do not store sensitive scan target credentials unless explicitly authorized.

## 4. Contact Us
If you have any questions about this Privacy Policy, please contact us at privacy@kineticscan.com.
    `
  },
  "terms-of-service": {
    title: "Terms of Service",
    content: `
## 1. Acceptance of Terms
By accessing or using KineticScan, you agree to be bound by these Terms of Service.

## 2. Authorized Use
KineticScan is a defensive security auditing tool. You may only initiate scans against domains and infrastructure that you own or have explicit authorization to audit. Unauthorized penetration testing is strictly prohibited.

## 3. Account Responsibilities
You are responsible for safeguarding the password that you use to access the service and for any activities or actions under your password.

## 4. Limitation of Liability
KineticScan shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your access to or use of the service.
    `
  },
  "data-security": {
    title: "Data Security Policy",
    content: `
## 1. Encryption Standards
All data is encrypted in transit using TLS 1.3. Data at rest is encrypted using AES-256 block-level encryption.

## 2. Access Control
Access to production systems is strictly limited to authorized Skyber Technologies personnel using multi-factor authentication (MFA) and zero-trust VPNs.

## 3. Vulnerability Disclosure
We maintain a private bug bounty program. If you discover a security vulnerability in our systems, please report it to security@skyber.dev.
    `
  },
  "cookie-policy": {
    title: "Cookie Policy",
    content: `
## 1. What Are Cookies
Cookies are small pieces of text sent to your web browser by a website you visit. They help the website remember information about your visit.

## 2. Essential Cookies
We use essential cookies (such as JWT session tokens) to authenticate users and prevent fraudulent use of user accounts. The platform cannot function properly without these cookies.

## 3. Analytics Cookies
We use analytics cookies to understand how our users interact with the platform, allowing us to continuously improve the user experience.
    `
  }
};

export default function PolicyDetailsPage({ params }: { params: { slug: string } }) {
  const data = policyData[params.slug];
  
  if (!data) {
    return notFound();
  }

  return (
    <div className="w-full flex flex-col items-center animate-in fade-in duration-700 pb-24">
      <PageHero 
        title={data.title}
        breadcrumbs={[
          { label: "Policies", href: "/policies" },
          { label: data.title, href: `/policies/${params.slug}` }
        ]}
      />

      <div className="w-full max-w-5xl flex flex-col lg:flex-row gap-12 px-6 mt-8">
        {/* Table of Contents (Sticky) */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="sticky top-32 glass-card p-6">
            <h3 className="font-semibold text-lg mb-4">Table of Contents</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {data.content.split('\\n').filter(line => line.startsWith('##')).map((header, idx) => (
                <li key={idx} className="hover:text-white transition-colors cursor-pointer">
                  {header.replace('##', '').trim()}
                </li>
              ))}
            </ul>
            <div className="mt-8 pt-6 border-t border-white/10">
              <Link href="/policies" className="text-sm text-white/50 hover:text-white transition-colors">
                ← Back to Policies
              </Link>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 glass-card p-8 md:p-12 prose prose-invert prose-white max-w-none">
          {data.content.split('\\n').map((line, idx) => {
            if (line.startsWith('##')) {
              return <h2 key={idx} className="text-2xl font-bold mt-8 mb-4">{line.replace('##', '').trim()}</h2>;
            }
            if (line.startsWith('-')) {
              return <li key={idx} className="ml-4 list-disc text-muted-foreground">{line.replace('-', '').trim()}</li>;
            }
            if (line.trim() === '') {
              return <br key={idx} />;
            }
            return <p key={idx} className="text-muted-foreground leading-relaxed">{line}</p>;
          })}
        </div>
      </div>
    </div>
  );
}
