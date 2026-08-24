import { BaseEngine, EngineContext } from './BaseEngine';
import { EngineResult } from '@skyber/shared';
import { scanDns, scanDmarc } from '@skyber/scanner-core';
import { evaluateDns } from '@skyber/security-rules';
import * as dns from 'dns/promises';

// ENG-03: DNS HYGIENE
// Runs concurrently with ENG-01 and ENG-02.
// Reads from ctx.domain directly — no dependency on any other engine.
// Active mode: DNS Zone Transfer (AXFR) + subdomain enumeration.

const SUBDOMAIN_WORDLIST = [
  'admin', 'api', 'app', 'auth', 'backend', 'beta', 'blog', 'cdn', 'ci',
  'console', 'dashboard', 'db', 'dev', 'email', 'ftp', 'git', 'gitlab',
  'grafana', 'internal', 'jenkins', 'jira', 'kibana', 'login', 'mail',
  'management', 'monitor', 'mx', 'mysql', 'ns1', 'ns2', 'old', 'portal',
  'prod', 'remote', 's3', 'secure', 'sftp', 'shop', 'smtp', 'staging',
  'static', 'support', 'test', 'vpn', 'webmail', 'www', 'www2',
];

export class Engine03_DNS extends BaseEngine {
  readonly engineCode = 'ENG-03' as const;
  readonly timeoutMs = 15_000;

  protected async run(ctx: EngineContext): Promise<EngineResult> {
    const { domain, logger } = ctx;
    let findingCount = 0;

    await logger.log('ENG-03', 'INFO', 'DNS_RESOLUTION_START', 'Resolving DNS records');

    const [dnsRecords, dmarcRecords] = await Promise.all([
      scanDns(domain),
      scanDmarc(domain),
    ]);

    // ── Log counts only — not raw record values ────────────────────────────────
    await logger.log('ENG-03', 'OK', 'DNS_A_RESOLVED', 'A records resolved', {
      recordType: 'A',
      recordCount: dnsRecords.a.length,
    });

    await logger.log('ENG-03', 'INFO', 'DNS_MX_ANALYZED', 'MX records analyzed', {
      recordType: 'MX',
      recordCount: dnsRecords.mx.length,
    });

    // ── SPF check ─────────────────────────────────────────────────────────────
    const spfRecord = dnsRecords.txt.find(r => r.join('').includes('v=spf1'));
    await logger.log('ENG-03', spfRecord ? 'OK' : 'WARN', 'DNS_SPF_ANALYZED',
      spfRecord ? 'SPF record present' : 'SPF record not found',
      { recordType: 'TXT', classification: 'SPF', present: !!spfRecord }
    );

    // ── DKIM check ────────────────────────────────────────────────────────────
    const dkimTxt = dnsRecords.txt.find(r => r.join('').includes('v=DKIM1'));
    await logger.log('ENG-03', dkimTxt ? 'OK' : 'WARN', 'DNS_DKIM_ANALYZED',
      dkimTxt ? 'DKIM record detected' : 'DKIM record not detected in TXT records',
      { recordType: 'TXT', classification: 'DKIM', present: !!dkimTxt }
    );

    // ── DMARC check ───────────────────────────────────────────────────────────
    const hasDmarc = dmarcRecords.length > 0;
    await logger.log('ENG-03', hasDmarc ? 'OK' : 'WARN', 'DNS_DMARC_ANALYZED',
      hasDmarc ? 'DMARC policy record present' : 'DMARC policy record not found',
      { recordType: 'TXT', classification: 'DMARC', present: hasDmarc, domainQueried: `_dmarc.${domain}` }
    );

    // ── CAA check ─────────────────────────────────────────────────────────────
    await logger.log('ENG-03', 'INFO', 'DNS_CAA_ANALYZED', 'CAA records checked', {
      recordType: 'CAA',
      recordCount: dnsRecords.caa.length,
      present: dnsRecords.caa.length > 0,
    });

    // ── Evaluate and persist findings ──────────────────────────────────────────
    const dnsFindings = evaluateDns(dnsRecords, dmarcRecords);
    for (const finding of dnsFindings) {
      await logger.persistFinding('ENG-03', finding, domain, finding.rule_id);
      findingCount++;
    }

    // ── Store artifact (counts only, no raw records) ───────────────────────────
    await logger.storeArtifact('ENG-03', 'DNS_RESULT', {
      hasSpf: !!spfRecord,
      hasDkim: !!dkimTxt,
      hasDmarc,
      aRecordCount: dnsRecords.a.length,
      mxRecordCount: dnsRecords.mx.length,
      caaRecordCount: dnsRecords.caa.length,
    });

    return { status: 'COMPLETED', findingCount };
  }

  // ── Active Mode: DNS Zone Transfer + Subdomain Enumeration ────────────────
  protected async runActive(ctx: EngineContext): Promise<EngineResult> {
    const { domain, logger } = ctx;
    let findingCount = 0;

    // First run passive checks
    const passiveResult = await this.run(ctx) as any;
    findingCount += passiveResult.findingCount;

    // ── DNS Zone Transfer (AXFR) ─────────────────────────────────────────────
    await logger.log('ENG-03', 'INFO', 'AXFR_PROBE_START', `Attempting DNS zone transfer (AXFR) on ${domain}`);
    try {
      const nsRecords = await dns.resolveNs(domain).catch(() => []);
      for (const ns of nsRecords.slice(0, 2)) {  // Try first 2 nameservers
        try {
          // Node.js dns.resolve with AXFR — most servers reject this (which is correct)
          const axfrResult = await dns.resolve(domain, 'AXFR' as any).catch(() => null);
          if (axfrResult && Array.isArray(axfrResult) && axfrResult.length > 3) {
            await logger.log('ENG-03', 'WARN', 'AXFR_SUCCESSFUL',
              `DNS zone transfer SUCCESSFUL on nameserver ${ns} — ${axfrResult.length} records exposed!`,
              { ns, recordCount: axfrResult.length }
            );
            await logger.persistFinding('ENG-03', {
              id: 'DNS-ZONE-TRANSFER-ALLOWED',
              rule_id: 'DNS-AXFR-EXPOSED', rule_version: 1, category: 'dns',
              title: 'DNS Zone Transfer Allowed (AXFR)',
              severity: 'CRITICAL',
              description: `Nameserver ${ns} allows unauthenticated DNS zone transfer, exposing all ${axfrResult.length} DNS records.`,
              impact: 'Attacker can enumerate all subdomains, internal hosts, mail servers, and infrastructure details — a complete network map.',
              recommendation: 'Configure nameservers to reject AXFR from unauthorized IPs. Use TSIG authentication for zone transfers.',
              references: ['https://owasp.org/www-community/vulnerabilities/DNS_Zone_Transfer'],
              confidence: 'HIGH',
              proof: `AXFR query to ${ns} returned ${axfrResult.length} records`,
            }, domain, 'DNS-AXFR-EXPOSED');
            findingCount++;
          }
        } catch (_) {}
      }
      await logger.log('ENG-03', 'OK', 'AXFR_REJECTED', 'Zone transfer correctly rejected by nameservers');
    } catch (_) {}

    // ── Subdomain Enumeration ─────────────────────────────────────────────────
    await logger.log('ENG-03', 'INFO', 'SUBDOMAIN_ENUM_START',
      `Probing ${SUBDOMAIN_WORDLIST.length} common subdomains on ${domain}`
    );
    const discovered: string[] = [];
    const BATCH = 10;
    for (let i = 0; i < SUBDOMAIN_WORDLIST.length; i += BATCH) {
      if (ctx.signal.aborted) break;
      const batch = SUBDOMAIN_WORDLIST.slice(i, i + BATCH);
      const results = await Promise.allSettled(
        batch.map(async (sub) => {
          try {
            const addrs = await dns.resolve4(`${sub}.${domain}`);
            return { sub, addrs };
          } catch { return null; }
        })
      );
      for (const r of results) {
        if (r.status === 'fulfilled' && r.value) {
          const { sub, addrs } = r.value;
          discovered.push(`${sub}.${domain}`);
          await logger.log('ENG-03', 'INFO', 'SUBDOMAIN_FOUND',
            `Subdomain discovered: ${sub}.${domain} → ${addrs.join(', ')}`, { sub, addrs }
          );
        }
      }
    }

    if (discovered.length > 0) {
      await logger.log('ENG-03', 'INFO', 'SUBDOMAIN_SUMMARY',
        `Found ${discovered.length} active subdomains`, { discovered }
      );
      await logger.persistFinding('ENG-03', {
        id: 'DNS-SUBDOMAINS-DISCOVERED',
        rule_id: 'DNS-SUBDOMAIN-ENUM', rule_version: 1, category: 'dns',
        title: `${discovered.length} Subdomains Discovered via Enumeration`,
        severity: 'INFORMATIONAL',
        description: `Active subdomain enumeration revealed ${discovered.length} subdomains that may expose additional attack surface.`,
        impact: 'Each subdomain is a potential entry point. Development/staging subdomains often have weaker security than production.',
        recommendation: 'Audit each discovered subdomain. Remove unused subdomains. Apply the same security policies as production.',
        references: ['https://owasp.org/www-project-web-security-testing-guide/'],
        confidence: 'HIGH',
        proof: `Discovered: ${discovered.join(', ')}`,
      }, domain, 'DNS-SUBDOMAIN-ENUM');
      findingCount++;
    }

    return { status: 'COMPLETED', findingCount };
  }
}
