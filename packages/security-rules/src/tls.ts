import { Finding } from '@skyber/shared';
import { TlsScanResult } from '@skyber/scanner-core';

export function evaluateTls(res: TlsScanResult): Finding[] {
  const findings: Finding[] = [];

  // Certificate validity
  if (!res.authorized) {
    findings.push({
      id: 'TLS-CERT-INVALID',
      rule_id: 'TLS-CERT-INVALID',
      rule_version: 1,
      category: 'tls',
      title: 'Invalid TLS Certificate',
      severity: 'CRITICAL',
      description: 'The TLS certificate is invalid, self-signed, or untrusted by standard root stores.',
      impact: 'Users may see browser warnings and the connection is susceptible to active MITM interception.',
      recommendation: 'Obtain and install a valid certificate from a trusted Certificate Authority (e.g., Let\'s Encrypt).',
      references: ['https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Protection_Cheat_Sheet.html'],
      confidence: 'HIGH'
    });
  }

  // Check Expiration
  if (res.certificate && res.certificate.valid_to) {
    const validTo = new Date(res.certificate.valid_to);
    const now = new Date();
    const daysRemaining = (validTo.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

    if (daysRemaining < 0) {
      findings.push({
        id: 'TLS-CERT-EXPIRED',
        rule_id: 'TLS-CERT-EXPIRED',
      rule_version: 1,
        category: 'tls',
        title: 'Expired TLS Certificate',
        severity: 'CRITICAL',
        description: `The TLS certificate expired on ${validTo.toISOString()}.`,
        impact: 'Browsers will block access to the site, preventing users from connecting securely.',
        recommendation: 'Renew the TLS certificate immediately.',
        references: ['https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Protection_Cheat_Sheet.html'],
        confidence: 'HIGH'
      });
    } else if (daysRemaining < 14) {
      findings.push({
        id: 'TLS-CERT-EXPIRING-SOON',
        rule_id: 'TLS-CERT-EXPIRING-SOON',
      rule_version: 1,
        category: 'tls',
        title: 'TLS Certificate Expiring Soon',
        severity: 'MEDIUM',
        description: `The TLS certificate will expire in ${Math.round(daysRemaining)} days (on ${validTo.toISOString()}).`,
        impact: 'If the certificate is not renewed, the site will soon become inaccessible to users.',
        recommendation: 'Ensure automated certificate renewal is configured and working.',
        references: ['https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Protection_Cheat_Sheet.html'],
        confidence: 'HIGH'
      });
    }
  }

  // Protocol Version
  const outdatedProtocols = ['TLSv1', 'TLSv1.1', 'SSLv3', 'SSLv2'];
  if (outdatedProtocols.includes(res.protocol)) {
    findings.push({
      id: 'TLS-OUTDATED-PROTOCOL',
      rule_id: 'TLS-OUTDATED-PROTOCOL',
      rule_version: 1,
      category: 'tls',
      title: `Outdated TLS Protocol: ${res.protocol}`,
      severity: 'HIGH',
      description: `The server negotiated an outdated and insecure protocol: ${res.protocol}.`,
      impact: 'The connection is vulnerable to known cryptographic attacks (e.g., POODLE, BEAST).',
      recommendation: 'Disable support for TLS 1.0, TLS 1.1, and all SSL versions. Enforce TLS 1.2 or TLS 1.3.',
      references: ['https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Protection_Cheat_Sheet.html'],
      confidence: 'HIGH'
    });
  }

  return findings;
}
