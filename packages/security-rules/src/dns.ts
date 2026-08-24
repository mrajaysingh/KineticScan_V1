import { Finding } from '@skyber/shared';
import { DnsRecords } from '@skyber/scanner-core';

export function evaluateDns(records: DnsRecords, dmarcRecords: string[][]): Finding[] {
  const findings: Finding[] = [];

  // SPF Check
  const txtStrings = records.txt.map(chunk => chunk.join(''));
  const spfRecord = txtStrings.find(r => r.startsWith('v=spf1'));
  
  if (!spfRecord) {
    findings.push({
      id: 'DNS-SPF-MISSING',
      rule_id: 'DNS-SPF-MISSING',
      rule_version: 1,
      category: 'dns',
      title: 'Missing SPF Record',
      severity: 'MEDIUM',
      description: 'No Sender Policy Framework (SPF) record was found in the DNS TXT records.',
      impact: 'Attackers can spoof emails from this domain, damaging domain reputation and aiding phishing campaigns.',
      recommendation: 'Publish an SPF record (e.g., v=spf1 -all) restricting which servers can send email on behalf of your domain.',
      references: ['https://www.rfc-editor.org/rfc/rfc7208'],
      confidence: 'HIGH'
    });
  } else if (!spfRecord.endsWith('-all')) {
     findings.push({
      id: 'DNS-SPF-WEAK',
      rule_id: 'DNS-SPF-WEAK',
      rule_version: 1,
      category: 'dns',
      title: 'Weak SPF Record (Softfail/Neutral)',
      severity: 'LOW',
      description: `The SPF record does not end with a hard fail (-all). Found: ${spfRecord}`,
      impact: 'Emails failing SPF checks may still be accepted by receiving mail servers.',
      recommendation: 'Consider migrating to a hard fail (-all) policy after testing.',
      references: ['https://www.rfc-editor.org/rfc/rfc7208'],
      confidence: 'HIGH'
    });
  }

  // DMARC Check
  const dmarcStrings = dmarcRecords.map(chunk => chunk.join(''));
  const dmarcRecord = dmarcStrings.find(r => r.startsWith('v=DMARC1'));

  if (!dmarcRecord) {
    findings.push({
      id: 'DNS-DMARC-MISSING',
      rule_id: 'DNS-DMARC-MISSING',
      rule_version: 1,
      category: 'dns',
      title: 'Missing DMARC Record',
      severity: 'MEDIUM',
      description: 'No DMARC record was found at _dmarc.domain.com.',
      impact: 'Domain owners lack visibility into email spoofing and cannot enforce strict SPF/DKIM policies.',
      recommendation: 'Publish a DMARC record, starting with p=none and eventually moving to p=reject.',
      references: ['https://dmarc.org/'],
      confidence: 'HIGH'
    });
  }

  // CAA Check
  if (records.caa.length === 0) {
    findings.push({
      id: 'DNS-CAA-MISSING',
      rule_id: 'DNS-CAA-MISSING',
      rule_version: 1,
      category: 'dns',
      title: 'Missing CAA Record',
      severity: 'LOW',
      description: 'No Certificate Authority Authorization (CAA) record was found.',
      impact: 'Any Certificate Authority (CA) can issue a certificate for this domain if they are compromised or tricked.',
      recommendation: 'Publish CAA records to explicitly authorize specific CAs to issue certificates for your domain.',
      references: ['https://www.rfc-editor.org/rfc/rfc6844'],
      confidence: 'HIGH'
    });
  }

  return findings;
}
