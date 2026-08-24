# SKYBER Website Security Scanner - Project Plan

## 1. Product Goal
Build a production-quality website security audit platform that analyzes:
- HTTP/HTTPS configuration & Security headers
- Cookies
- TLS/certificate configuration
- DNS security configuration
- Detected technologies
- Client-side JavaScript libraries
- Known vulnerabilities associated with confidently detected library versions
- Limited common-port exposure
- Overall security score & Severity-based findings
- Remediation recommendations & Downloadable security reports

## 2. Repository Structure
```
skyber-security-scanner/
├── apps/
│   ├── web/                # Next.js frontend
│   └── api/                # Fastify REST API
├── workers/
│   └── scanner/            # BullMQ worker instances
├── packages/
│   ├── scanner-core/       # Core HTTP/TLS/DNS scanning utilities
│   ├── security-rules/     # Configurable rules for headers, cookies, etc.
│   ├── risk-engine/        # Scoring and grading logic
│   ├── database/           # Prisma client and schema
│   ├── shared/             # Shared types, Zod schemas, utilities
│   └── config/             # Centralized configuration (env parsing, constants)
├── services/
│   └── vulnerability-intelligence/ # OSV/NVD API integration
├── docs/
│   ├── architecture/       # Architecture diagrams and specs
│   ├── api/                # API documentation
│   ├── security/           # Threat models, SSRF protection details
│   └── deployment/         # Deployment runbooks and infrastructure docs
├── infra/
│   ├── docker/             # Dockerfiles and compose setups
│   ├── nginx/              # Nginx configurations
│   └── aws/                # Terraform/CDK or generic AWS setup instructions
└── tests/
    ├── unit/               # Unit tests
    ├── integration/        # Integration tests
    └── security/           # Security and SSRF regression tests
```

## 3. Scanner Module Interfaces
```typescript
interface ScannerInput {
  targetId: string;
  url: string;
  normalizedDomain: string;
}

interface ScannerResult {
  module: 'http' | 'tls' | 'dns' | 'technology' | 'javascript' | 'exposure';
  status: 'success' | 'error';
  findings: Finding[];
  metadata: Record<string, any>;
  durationMs: number;
}
```

## 4. Finding Schema
```json
{
  "id": "HDR-001",
  "category": "headers",
  "title": "Missing Content-Security-Policy",
  "severity": "MEDIUM",
  "score": 4,
  "evidence": "Content-Security-Policy header was not present.",
  "impact": "The absence of CSP removes an important browser-side mitigation against certain classes of injection attacks.",
  "recommendation": "Implement a restrictive CSP appropriate to the application.",
  "references": ["OWASP", "MDN"],
  "confidence": "HIGH"
}
```

## 5. Risk Scoring Design
- **Weights**: Critical (10), High (7), Medium (4), Low (1), Informational (0).
- **Calculation**: Subtract points from a baseline of 100 based on findings. Configurable via `risk-rules/`.
- **Grade scale**:
  - 90-100: A+
  - 80-89: A
  - 70-79: B
  - 60-69: C
  - 50-59: D
  - < 50: F

## 6. Development Phases & Task Checklist

### Phase 0 — Architecture and Security
- [ ] Define repository structure
- [ ] Define database schema (Prisma)
- [ ] Define scanner interfaces and finding schema
- [ ] Define risk engine and API contract
- [ ] Implement URL normalization and safe DNS resolution
- [ ] Implement SSRF protection (IP blocking, redirect validation)
- [ ] Implement rate limiting design
**Deliverable**: Architecture document + initial repository.

### Phase 1 — HTTP Scanner
- [ ] HTTP client with timeouts and size limits
- [ ] HTTPS detection & redirect handling
- [ ] Security headers and cookie parser
- [ ] Header rules and finding engine
**Deliverable**: Working HTTP security scan.

### Phase 2 — TLS Scanner
- [ ] Certificate inspection and expiry checks
- [ ] Hostname validation and TLS protocol checks
- [ ] Optional SSL Labs integration
**Deliverable**: TLS security module.

### Phase 3 — DNS Scanner
- [ ] DNS resolver & record collection (A, AAAA, MX, TXT)
- [ ] SPF, DMARC, CAA, DNSSEC checks
**Deliverable**: DNS security module.

### Phase 4 — Technology Scanner
- [ ] HTML parser and script extraction
- [ ] Technology fingerprints (framework, CMS, etc.)
**Deliverable**: Technology detection engine.

### Phase 5 — Vulnerability Intelligence
- [ ] OSV & NVD clients with caching
- [ ] Package normalization & CVE enrichment
**Deliverable**: JavaScript vulnerability detection.

### Phase 6 — Exposure Scanner
- [ ] DNS resolution for target IP
- [ ] Controlled TCP checks on limited common ports
**Deliverable**: Controlled exposure module.

### Phase 7 — Worker System
- [ ] Redis + BullMQ integration
- [ ] Worker architecture with retries, timeouts, and state tracking
**Deliverable**: Fully asynchronous scanning engine.

### Phase 8 — Risk Engine
- [ ] Severity model, confidence, and scoring
- [ ] Grade assignment and configurable rules
**Deliverable**: SKYBER scoring engine.

### Phase 9 — Frontend
- [ ] Landing page & scan submission form
- [ ] Live progress UI & dashboard (findings, charts)
**Deliverable**: Complete web application.

### Phase 10 — Reports
- [ ] Report template and PDF generation
**Deliverable**: Downloadable security assessment.

### Phase 11 — Production Hardening
- [ ] Docker production builds (Nginx, API, Web, Workers)
- [ ] Cloudflare, HTTPS, secrets management, logging
**Deliverable**: Production-ready deployment.

### Phase 12 — Public Launch
- [ ] Documentation, legal policies, SEO, analytics
**Deliverable**: Public SKYBER scanner.

## 7. Testing Strategy
- Unit test all rules and parsers.
- Integration test for queues and database.
- Security tests specifically for SSRF (local IPs, rebinding, metadata endpoints).

## 8. Production-Readiness Checklist
- [ ] SSRF protections verified.
- [ ] Docker images optimized and secured.
- [ ] Redis and PostgreSQL tuned for production.
- [ ] Rate limits and Turnstile configured.
- [ ] Logging does not expose sensitive data or raw scanner output.
