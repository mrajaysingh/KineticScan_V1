import { AuditReportData, ScanHistoryRecord, ScoreTrendPoint, ScanModule, TerminalLogEntry, NotificationItem } from '../types';

export const INITIAL_MODULES: ScanModule[] = [
  {
    id: 'mod-1',
    name: 'HTTP Analysis',
    code: 'MOD-01',
    icon: 'public',
    description: 'Analyzed security headers, CORS policies, and response directives.',
    status: 'completed',
    duration: '0.8s',
    progress: 100,
  },
  {
    id: 'mod-2',
    name: 'TLS/SSL Validation',
    code: 'MOD-02',
    icon: 'lock',
    description: 'Verified certificate validity, cipher suites, and protocol support.',
    status: 'completed',
    duration: '1.2s',
    progress: 100,
  },
  {
    id: 'mod-3',
    name: 'DNS Records',
    code: 'MOD-03',
    icon: 'dns',
    description: 'Checked SPF, DKIM, DMARC, and zone transfer vulnerabilities.',
    status: 'completed',
    duration: '0.5s',
    progress: 100,
  },
  {
    id: 'mod-4',
    name: 'Tech Stack',
    code: 'MOD-04',
    icon: 'memory',
    description: 'Fingerprinting server software, frameworks, and CMS versions.',
    status: 'running',
    duration: 'Running...',
    progress: 42,
    substatus: 'Fingerprinting... 42%',
  },
  {
    id: 'mod-5',
    name: 'JS Analysis',
    code: 'MOD-05',
    icon: 'javascript',
    description: 'Scanning client-side scripts for exposed secrets and dependencies.',
    status: 'pending',
    duration: '--',
    progress: 0,
  },
  {
    id: 'mod-6',
    name: 'Exposure Check',
    code: 'MOD-06',
    icon: 'warning',
    description: 'Checking dark web feeds, pastebins, and known breach databases.',
    status: 'pending',
    duration: '--',
    progress: 0,
  },
];

export const MOCK_TERMINAL_LOGS: TerminalLogEntry[] = [
  { id: '1', timestamp: '10:42:01', level: 'INFO', module: 'Core', message: 'Initializing scan sequence for target: example.com' },
  { id: '2', timestamp: '10:42:02', level: 'INFO', module: 'DNS', message: 'Resolving A/AAAA records...' },
  { id: '3', timestamp: '10:42:02', level: 'OK', module: 'DNS', message: 'Resolved: 93.184.216.34 (US-East)' },
  { id: '4', timestamp: '10:42:03', level: 'INFO', module: 'HTTP', message: 'Probing common ports (80, 443, 8080)...' },
  { id: '5', timestamp: '10:42:03', level: 'OK', module: 'HTTP', message: 'Port 443 open. Requesting headers.' },
  { id: '6', timestamp: '10:42:04', level: 'WARN', module: 'HTTP', message: 'Missing Strict-Transport-Security header.' },
  { id: '7', timestamp: '10:42:04', level: 'INFO', module: 'TLS', message: 'Negotiating cipher suites...' },
  { id: '8', timestamp: '10:42:05', level: 'OK', module: 'TLS', message: 'Certificate valid. Issuer: DigiCert Global Root G2' },
  { id: '9', timestamp: '10:42:06', level: 'INFO', module: 'Tech', message: 'Generating request payloads...' },
  { id: '10', timestamp: '10:42:07', level: 'EXEC', module: 'Tech', message: 'Sending signature probes [42/100]' },
  { id: '11', timestamp: '10:42:09', level: 'DEBUG', module: 'DNS', message: 'Brute-forcing subdomains with wordlist: default.txt...' },
  { id: '12', timestamp: '10:42:14', level: 'EXEC', module: 'DNS', message: "Discovered 'dev.example.com' (192.168.1.50)" },
  { id: '13', timestamp: '10:42:18', level: 'INFO', module: 'JS', message: 'Extracting bundled scripts from HTML payload' },
  { id: '14', timestamp: '10:42:22', level: 'WARN', module: 'Exposure', message: 'Found 1 legacy API endpoint exposed on port 8080' },
];

export const DEFAULT_AUDIT_REPORT: AuditReportData = {
  id: 'rep-001',
  target: 'production-cluster-01',
  generatedAt: 'Oct 24, 2024 • 14:32 UTC',
  overallGrade: 'B+',
  overallScore: 78,
  summary: 'Target exhibits strong fundamental security posture with isolated critical findings.',
  distribution: {
    critical: 3,
    high: 12,
    medium: 28,
    low: 45,
  },
  findings: [
    {
      id: 'f-1',
      vulnId: 'CVE-2023-44487',
      description: 'HTTP/2 Rapid Reset vulnerability leading to DoS',
      severity: 'Critical',
      cvss: 9.8,
      category: 'Denial of Service',
      endpoint: 'https://production-cluster-01.internal/api/v2/stream',
      impact: 'Allows an attacker to initiate many HTTP/2 streams and immediately cancel them with RST_STREAM frames, consuming substantial server resources and causing complete denial of service.',
      recommendation: 'Update web server reverse proxy (Nginx / Envoy / HAProxy) to the latest patched releases with HTTP/2 stream limit enforcement.',
      evidence: 'Negotiated HTTP/2 ALPN. Server accepted 500 RST_STREAM frames per connection without throttling or rate limit intervention.',
      remediationSnippet: `# Nginx configuration fix
http {
    keepalive_requests 1000;
    http2_max_concurrent_streams 128;
    limit_req_zone $binary_remote_addr zone=one:10m rate=10r/s;
}`,
      references: ['https://nvd.nist.gov/vuln/detail/CVE-2023-44487', 'https://cloud.google.com/blog/products/identity-security/how-it-works-the-novel-http2-rapid-reset-ddos-attack'],
      resolved: false,
    },
    {
      id: 'f-2',
      vulnId: 'SKY-AST-104',
      description: 'Exposed admin interface on secondary node',
      severity: 'Critical',
      cvss: 9.1,
      category: 'Access Control',
      endpoint: 'http://node-02.production-cluster-01:8080/admin/dashboard',
      impact: 'Direct access to administrative cluster controller without mutual TLS or VPN gateway requirement. Potential for full infrastructure takeover.',
      recommendation: 'Restrict port 8080 to internal VPC security groups and enforce Single Sign-On (SSO) with MFA on all administrative routes.',
      evidence: 'HTTP 200 OK returned on GET /admin/dashboard with exposed debug endpoints /metrics and /env.',
      remediationSnippet: `# AWS Security Group rule modification
aws ec2 revoke-security-group-ingress \\
    --group-id sg-08b3e219481 \\
    --protocol tcp --port 8080 \\
    --cidr 0.0.0.0/0`,
      references: ['OWASP Top 10 - A01:2021-Broken Access Control'],
      resolved: false,
    },
    {
      id: 'f-3',
      vulnId: 'CVE-2022-2992',
      description: 'Misconfigured cross-origin resource sharing (CORS)',
      severity: 'High',
      cvss: 7.5,
      category: 'CORS & Headers',
      endpoint: 'https://production-cluster-01.internal/api/user/profile',
      impact: 'Access-Control-Allow-Origin dynamically reflects arbitrary Origin headers with Access-Control-Allow-Credentials set to true, allowing cross-origin credential extraction.',
      recommendation: 'Maintain a strict whitelist of approved origins. Do not echo back user-supplied Origin headers when credentials are supported.',
      evidence: 'Request Origin: https://evil.attacker.com responded with Access-Control-Allow-Origin: https://evil.attacker.com and Access-Control-Allow-Credentials: true',
      remediationSnippet: `// Express.js CORS secure policy
const allowedOrigins = ['https://app.skyber.com', 'https://admin.skyber.com'];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS policy'));
    }
  },
  credentials: true
}));`,
      references: ['OWASP - CORS Security Guidelines'],
      resolved: false,
    },
    {
      id: 'f-4',
      vulnId: 'SKY-SEC-088',
      description: 'Weak TLS configuration (TLS 1.1 enabled)',
      severity: 'Medium',
      cvss: 5.3,
      category: 'Cryptography',
      endpoint: 'https://production-cluster-01.internal:443',
      impact: 'TLS 1.0 and TLS 1.1 utilize obsolete cryptographic primitives susceptible to downgrade attacks and POODLE/BEAST variants.',
      recommendation: 'Disable TLS 1.0 and TLS 1.1. Enforce TLS 1.2 and TLS 1.3 exclusively with forward secrecy cipher suites.',
      evidence: 'Handshake completed successfully using TLSv1.1 with cipher suite TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA.',
      remediationSnippet: `# TLS hardening in Nginx
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384';
ssl_prefer_server_ciphers on;`,
      references: ['NIST SP 800-52 Rev. 2'],
      resolved: false,
    },
    {
      id: 'f-5',
      vulnId: 'SKY-SEC-012',
      description: 'Missing secure flag on non-critical cookie',
      severity: 'Low',
      cvss: 2.1,
      category: 'Cookie Security',
      endpoint: 'Set-Cookie: preferences_lang=en; Path=/',
      impact: 'Cookie may be transmitted over plaintext HTTP if user is redirected through unencrypted channels.',
      recommendation: 'Append Secure, HttpOnly, and SameSite=Lax attributes to all cookies.',
      evidence: 'Set-Cookie header received without Secure attribute: preferences_lang=en; Path=/',
      remediationSnippet: `// Cookie hardening
res.cookie('preferences_lang', 'en', {
  secure: true,
  httpOnly: true,
  sameSite: 'lax',
  maxAge: 86400000
});`,
      references: ['OWASP Cookie Security Cheat Sheet'],
      resolved: false,
    },
  ],
};

export const CORE_API_PROD_REPORT: AuditReportData = {
  id: 'rep-002',
  target: 'core-api-prod',
  generatedAt: '2024-10-27 14:32 UTC',
  overallGrade: 'B+',
  overallScore: 78,
  summary: 'Target exhibits 2 critical and 1 high risk vulnerabilities in exposed webhook & serialization endpoints.',
  distribution: {
    critical: 2,
    high: 12,
    medium: 24,
    low: 18,
  },
  findings: [
    {
      id: 'cf-1',
      vulnId: 'VULN-089',
      description: 'Unauthenticated Remote Code Execution (RCE) via Deserialization',
      severity: 'Critical',
      cvss: 9.8,
      category: 'Remote Code Execution',
      endpoint: 'https://core-api-prod.domain.com/api/v1/jobs/import',
      impact: 'Insecure deserialization of Java / Python payload allows unauthenticated remote attackers to execute arbitrary shell commands inside the host container.',
      recommendation: 'Replace object deserialization with standard JSON/Protobuf schemas with strict input validation.',
      evidence: 'Sent serialized gadget payload triggering remote DNS pingback to skyber-canary-logger.net.',
      remediationSnippet: `// Replace unsafe serialization with JSON validation
const Ajv = require('ajv');
const ajv = new Ajv();
const valid = ajv.validate(jobSchema, JSON.parse(req.body));
if (!valid) return res.status(400).json({ error: 'Invalid payload structure' });`,
      references: ['CWE-502: Deserialization of Untrusted Data'],
      resolved: false,
    },
    {
      id: 'cf-2',
      vulnId: 'VULN-042',
      description: 'Server-Side Request Forgery (SSRF) in webhook handler',
      severity: 'High',
      cvss: 8.2,
      category: 'SSRF',
      endpoint: 'https://core-api-prod.domain.com/api/v1/webhooks/test',
      impact: 'The webhook tester accepts arbitrary loopback/internal IP addresses (e.g. 169.254.169.254, 127.0.0.1), permitting internal cloud metadata exfiltration.',
      recommendation: 'Implement IP blacklisting for loopback and link-local subnets (169.254.0.0/16, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) and resolve hostnames before making outbound requests.',
      evidence: 'Queried http://169.254.169.254/latest/meta-data/ and successfully received EC2 instance metadata.',
      remediationSnippet: `// IP Whitelist & DNS resolution check
const dns = require('dns').promises;
const isPrivateIp = require('private-ip');

async function validateWebhookUrl(url) {
  const parsed = new URL(url);
  const addresses = await dns.resolve4(parsed.hostname);
  if (addresses.some(ip => isPrivateIp(ip))) {
    throw new Error('SSRF Blocked: Destination is a private network address');
  }
}`,
      references: ['OWASP Server-Side Request Forgery Prevention Cheat Sheet'],
      resolved: false,
    },
    {
      id: 'cf-3',
      vulnId: 'VULN-112',
      description: 'Missing Content Security Policy (CSP) Header',
      severity: 'Medium',
      cvss: 5.3,
      category: 'Headers & XSS Prevention',
      endpoint: 'https://core-api-prod.domain.com/*',
      impact: 'Missing Content-Security-Policy header leaves the application susceptible to Cross-Site Scripting (XSS) and unauthorized script injection.',
      recommendation: 'Define a strict Content-Security-Policy header restricting script-src, style-src, and default-src to trusted CDNs or nonces.',
      evidence: 'Response lacked Content-Security-Policy or Content-Security-Policy-Report-Only headers.',
      remediationSnippet: `# Helmet or Nginx Header injection
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'nonce-rAnd0m'; object-src 'none'; base-uri 'self';" always;`,
      references: ['MDN Content Security Policy'],
      resolved: false,
    },
    {
      id: 'cf-4',
      vulnId: 'VULN-205',
      description: 'Information Disclosure: Server Banner',
      severity: 'Low',
      cvss: 3.1,
      category: 'Information Disclosure',
      endpoint: 'Server: nginx/1.18.0 (Ubuntu)',
      impact: 'Exact web server and OS version numbers help attackers match known public CVEs specific to nginx 1.18.0.',
      recommendation: 'Configure server_tokens off in Nginx configuration.',
      evidence: 'Header received: Server: nginx/1.18.0 (Ubuntu)',
      remediationSnippet: `server_tokens off;`,
      references: ['CIS Nginx Benchmark'],
      resolved: false,
    },
  ],
};

export const MOCK_HISTORY_RECORDS: ScanHistoryRecord[] = [
  {
    id: 'h-1',
    date: '2024-12-01',
    scanId: 'SCN-8892-A',
    status: 'Completed',
    grade: 'A+',
    score: 96,
    target: 'example.com',
  },
  {
    id: 'h-2',
    date: '2024-11-15',
    scanId: 'SCN-8841-B',
    status: 'Completed',
    grade: 'A',
    score: 92,
    target: 'example.com',
  },
  {
    id: 'h-3',
    date: '2024-10-28',
    scanId: 'SCN-8790-C',
    status: 'Review',
    grade: 'B-',
    score: 68,
    target: 'example.com',
  },
  {
    id: 'h-4',
    date: '2024-10-01',
    scanId: 'SCN-8712-A',
    status: 'Completed',
    grade: 'B+',
    score: 85,
    target: 'example.com',
  },
  {
    id: 'h-5',
    date: '2023-11-20 14:32:00',
    scanId: 'SCN-8829A',
    status: 'Completed',
    grade: 'A',
    score: 95,
    target: 'core-api-prod',
  },
  {
    id: 'h-6',
    date: '2023-10-15 09:15:22',
    scanId: 'SCN-7712B',
    status: 'Completed',
    grade: 'A-',
    score: 90,
    target: 'core-api-prod',
  },
  {
    id: 'h-7',
    date: '2023-09-02 11:45:00',
    scanId: 'SCN-6544C',
    status: 'Completed',
    grade: 'B+',
    score: 82,
    target: 'core-api-prod',
  },
  {
    id: 'h-8',
    date: '2023-08-10 16:20:11',
    scanId: 'SCN-5590D',
    status: 'Partial',
    grade: 'D',
    score: 65,
    target: 'core-api-prod',
  },
];

export const MOCK_TREND_POINTS_6M: ScoreTrendPoint[] = [
  { month: 'Jul', score: 60, grade: 'C+' },
  { month: 'Aug', score: 72, grade: 'B-' },
  { month: 'Sep', score: 68, grade: 'D' },
  { month: 'Oct', score: 85, grade: 'B+' },
  { month: 'Nov', score: 92, grade: 'A-' },
  { month: 'Dec', score: 96, grade: 'A+' },
];

export const MOCK_TREND_POINTS_1Y: ScoreTrendPoint[] = [
  { month: 'Jan', score: 54, grade: 'D' },
  { month: 'Feb', score: 58, grade: 'C-' },
  { month: 'Mar', score: 65, grade: 'C+' },
  { month: 'Apr', score: 62, grade: 'C' },
  { month: 'May', score: 70, grade: 'B-' },
  { month: 'Jun', score: 74, grade: 'B' },
  { month: 'Jul', score: 60, grade: 'C+' },
  { month: 'Aug', score: 72, grade: 'B-' },
  { month: 'Sep', score: 68, grade: 'D' },
  { month: 'Oct', score: 85, grade: 'B+' },
  { month: 'Nov', score: 92, grade: 'A-' },
  { month: 'Dec', score: 96, grade: 'A+' },
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Critical CVE Detected',
    message: 'HTTP/2 Rapid Reset vulnerability detected on production-cluster-01.',
    timestamp: '10 minutes ago',
    type: 'critical',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Scan Completed',
    message: 'Scheduled perimeter scan for example.com finished with Grade A+ (96/100).',
    timestamp: '2 hours ago',
    type: 'success',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'SSL Certificate Expiry Warning',
    message: 'Certificate for staging-ingress.internal expires in 14 days.',
    timestamp: 'Yesterday',
    type: 'warning',
    read: true,
  },
  {
    id: 'notif-4',
    title: 'Engine Update v2.4.0',
    message: 'Added 48 new zero-day signatures and enhanced DNS enumeration modules.',
    timestamp: '3 days ago',
    type: 'info',
    read: true,
  },
];
