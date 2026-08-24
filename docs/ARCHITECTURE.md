# Architecture Specification

## 1. High-Level Architecture
```mermaid
graph TD
    User((User)) --> CF[Cloudflare]
    CF --> Nginx[Nginx]
    Nginx --> Frontend[Next.js Frontend]
    Frontend --> API[Fastify REST API]
    API --> Redis[Redis / BullMQ]
    
    subgraph Scanner Workers
        Redis --> WorkerHTTP[HTTP Worker]
        Redis --> WorkerTLS[TLS Worker]
        Redis --> WorkerDNS[DNS Worker]
        Redis --> WorkerTech[Technology Worker]
        Redis --> WorkerJS[JavaScript Worker]
        Redis --> WorkerExp[Exposure Worker]
    end
    
    WorkerHTTP --> Aggregator[Result Aggregator]
    WorkerTLS --> Aggregator
    WorkerDNS --> Aggregator
    WorkerTech --> Aggregator
    WorkerJS --> Aggregator
    WorkerExp --> Aggregator
    
    Aggregator --> RiskEngine[Risk Engine]
    RiskEngine --> Postgres[(PostgreSQL)]
    Postgres --> API
```

## 2. Queue Architecture (Redis / BullMQ)
We use BullMQ to manage asynchronous scan tasks. The scanner must never perform a scan synchronously inside a single HTTP request.

### Queues
- `scan_orchestrator`: Manages the lifecycle of a single target scan.
- `scan_http`: Processes HTTP/HTTPS, Headers, and Cookies.
- `scan_tls`: Processes certificates and TLS rules.
- `scan_dns`: Gathers DNS records and applies security rules.
- `scan_tech`: Fingerprints technologies from HTML/Headers.
- `scan_js`: Queries OSV/NVD for JS library vulnerabilities.
- `scan_exposure`: Controlled TCP port checks.
- `scan_aggregator`: Merges findings and computes the final score.

### Job Lifecycle
1. User submits URL to API.
2. API validates, normalizes, and queues to `scan_orchestrator`.
3. Orchestrator dispatches sub-jobs to respective queues.
4. Workers process jobs, update state in Redis, and return findings.
5. Once all sub-jobs complete, orchestrator triggers `scan_aggregator`.
6. Aggregator stores final results in DB.

## 3. Technology Stack
- **Frontend**: Next.js 16+, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zod, Recharts, Lucide.
- **Backend API**: Node.js, Fastify, Zod, Prisma, TypeScript.
- **Database**: PostgreSQL.
- **Queue/Cache**: Redis, BullMQ.
- **Scanning Capabilities**: Native Node.js (HTTP, DNS, TLS, TCP), OSV/NVD API, optional Qualys SSL Labs API.
