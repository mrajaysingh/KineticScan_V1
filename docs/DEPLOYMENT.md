# Deployment Architecture

## 1. Infrastructure (AWS EC2)
The application will run on AWS EC2 using Docker and Docker Compose for the MVP.

### Component Layout (MVP)
- **Nginx**: Reverse proxy, TLS termination (handled by Cloudflare in front), static asset serving.
- **Frontend Container**: Next.js 16 application.
- **API Container**: Node.js/Fastify backend.
- **Worker Containers**: Multiple Node.js instances processing BullMQ jobs.
- **Redis Container**: ElastiCache Redis (or local Docker Redis for MVP).
- **PostgreSQL Container**: RDS PostgreSQL (or local Docker DB for MVP).

### Production Evolution
- Move PostgreSQL to AWS RDS.
- Move Redis to AWS ElastiCache.
- Deploy Containers using ECS Fargate or EKS instead of a single EC2 instance.

## 2. Docker Architecture
- `docker-compose.yml` defining services:
  - `web`: Next.js frontend (port 3000)
  - `api`: Fastify API (port 3001)
  - `worker`: Scanner workers (no exposed ports, scales horizontally)
  - `redis`: Redis server (port 6379)
  - `db`: PostgreSQL 16 (port 5432)

## 3. Environment Variables
```env
# Database
DATABASE_URL=postgresql://user:pass@db:5432/skyber?schema=public

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=

# App
NODE_ENV=production
API_PORT=3001
FRONTEND_URL=https://skyber.example.com

# External APIs
OSV_API_URL=https://api.osv.dev/v1/
NVD_API_KEY=optional
```

## 4. Security & Networking
- **Cloudflare**: DNS, WAF, DDoS protection, Turnstile.
- **Security Groups (AWS)**: 
  - Allow Inbound: 80, 443 from Cloudflare IPs only.
  - Allow Outbound: All (needed for scanning, but EC2 should be placed in a VPC with strict egress rules if possible).
- **Egress Filtering**: Ensure the worker nodes cannot route to AWS metadata (`169.254.169.254`) at the OS level (e.g., using `iptables` or AWS VPC routing) as a defense-in-depth measure alongside application-level SSRF protection.
