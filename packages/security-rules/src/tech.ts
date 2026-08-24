import { Finding } from '@skyber/shared';
import { TechIndicator } from '@skyber/scanner-core';

export function evaluateTechnology(technologies: TechIndicator[]): Finding[] {
  const findings: Finding[] = [];

  for (const tech of technologies) {
    // Generate a finding for known old versions (Simulation of Phase 5 OSV lookup for now)
    // In Phase 5, this will be handled by the vulnerability intelligence module.
    // For Phase 4, we just create informational findings detailing the detected tech stack.
    findings.push({
      id: `TECH-DETECTED-${tech.name.toUpperCase().replace(/\s+/g, '-')}`,
      rule_id: 'TECH-DETECTED',
      rule_version: 1,
      category: 'technology',
      title: `Technology Detected: ${tech.name}${tech.version ? ` (${tech.version})` : ''}`,
      severity: 'INFORMATIONAL',
      description: `The scanner detected ${tech.name} (${tech.category}) running on the target.`,
      impact: 'Technology fingerprints can help attackers identify potential vulnerabilities if the software is outdated.',
      recommendation: 'Ensure that this software is kept up-to-date and that unnecessary version headers are stripped.',
      references: [],
      confidence: tech.confidence
    });
    
    // Example basic rule: Obsolete jQuery
    if (tech.name === 'jQuery' && tech.version && tech.version.startsWith('1.')) {
        findings.push({
            id: `TECH-OBSOLETE-JQUERY`,
            rule_id: 'TECH-OBSOLETE-JQUERY',
      rule_version: 1,
            category: 'technology',
            title: `Obsolete jQuery Version: ${tech.version}`,
            severity: 'MEDIUM',
            description: `An obsolete version of jQuery (${tech.version}) was detected. jQuery 1.x is no longer supported.`,
            impact: 'Older versions of jQuery are vulnerable to Cross-Site Scripting (XSS) attacks via untrusted HTML inputs.',
            recommendation: 'Upgrade to a supported version of jQuery (3.x or later).',
            references: ['https://jquery.com/upgrade-guide/3.0/'],
            confidence: tech.confidence
        });
    }
  }

  return findings;
}
