import { Finding } from '@skyber/shared';
import { OsvVulnerability } from '@skyber/scanner-core';

export function evaluateOsvVulnerabilities(techName: string, version: string, vulns: OsvVulnerability[]): Finding[] {
  const findings: Finding[] = [];

  for (const vuln of vulns) {
    // Map severity string from OSV (if available) to our format
    let severity: Finding['severity'] = 'MEDIUM';
    const osvSeverity = vuln.database_specific?.severity?.toUpperCase() || '';
    
    if (osvSeverity === 'CRITICAL' || osvSeverity === 'HIGH') {
      severity = 'CRITICAL';
    } else if (osvSeverity === 'MODERATE' || osvSeverity === 'MEDIUM') {
      severity = 'HIGH';
    } else if (osvSeverity === 'LOW') {
      severity = 'MEDIUM';
    } else {
       // If no severity provided, default to HIGH if it has a CVE alias
       if (vuln.aliases && vuln.aliases.some(a => a.startsWith('CVE-'))) {
           severity = 'HIGH';
       }
    }

    const cveAlias = vuln.aliases?.find(a => a.startsWith('CVE-'));
    const findingId = cveAlias ? cveAlias : vuln.id;

    findings.push({
      id: `VULN-${findingId}`,
      rule_id: 'KNOWN-VULN',
      rule_version: 1,
      category: 'technology',
      title: `${findingId} in ${techName} ${version}`,
      severity,
      description: vuln.summary || vuln.details || `A known vulnerability (${findingId}) affects ${techName} version ${version}.`,
      impact: 'Exploitation could lead to unauthorized access, data exfiltration, or denial of service depending on the vulnerability.',
      recommendation: `Upgrade ${techName} to a patched version immediately.`,
      references: [`https://osv.dev/vulnerability/${vuln.id}`],
      confidence: 'HIGH'
    });
  }

  return findings;
}
