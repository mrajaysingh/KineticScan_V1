<div align="center">
  <img src="https://raw.githubusercontent.com/mrajaysingh/KineticScan_V1/main/apps/web/public/logo-print.svg" alt="KineticScan Logo" width="200"/>

  <h1>KineticScan</h1>
  
  <p>An Enterprise-Grade, Automated Perimeter Security Scanner and Reconnaissance Platform.</p>

  <p>
    <a href="https://kineticscan.skyber.dev"><strong>View Live Demo</strong></a> ·
    <a href="#-features"><strong>Features</strong></a> ·
    <a href="#-getting-started"><strong>Quick Start</strong></a> ·
    <a href="#-contributing"><strong>Contribute</strong></a>
  </p>
  
  <p>
    <img src="https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Docker-Enabled-2496ED?style=flat-square&logo=docker" alt="Docker" />
    <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen.svg?style=flat-square" alt="PRs Welcome" />
    <img src="https://img.shields.io/badge/Open%20Source-%E2%9D%A4-red?style=flat-square" alt="Open Source Love" />
  </p>
</div>

<br/>

## 📖 Overview

**KineticScan** (by Skyber) is a highly scalable, real-time security reconnaissance platform. It empowers security teams and bug bounty hunters to automatically map external attack surfaces. Simply input a target domain, and KineticScan will orchestrate a battery of concurrent analysis engines—from DNS profiling and WHOIS lookups to Subdomain Enumeration and SSL/TLS vulnerability checks.

KineticScan is **Open Source**! We believe in community-driven security. Whether you are adding a new scanning engine, refining the UI, or optimizing the Docker architecture, your contributions are welcome.

## ✨ Features

- ⚡ **Real-Time Streaming UI**: Server-Sent Events (SSE) push live scan updates directly to the client dashboard.
- 🧱 **Monorepo Architecture**: Built on NPM Workspaces, strictly separating Next.js web applications, shared utilities, and heavy backend scanning workers.
- 🛡️ **Concurrent Scanning Engines**: Executes modular security engines in parallel (DNS, Subdomains, SSL/TLS, Headers, WHOIS).
- ⚙️ **Asynchronous Job Queues**: Powered by Redis and BullMQ to efficiently queue and orchestrate resource-intensive tasks.
- 🗄️ **Robust State Management**: Uses PostgreSQL paired with Prisma ORM for type-safe data handling.
- 📄 **Advanced Reporting**: Generate deep, interactive, printable PDF reports of all perimeter findings.
- 🚀 **Containerized DevOps**: Fully Dockerized for both development and production, equipped with an automated EC2 deployment pipeline.

## 🏗️ Architecture

KineticScan utilizes a modern, modular Monorepo approach:
```text
KineticScan_V1/
├── apps/
│   └── web/                 # Next.js 14 Web Frontend (App Router, Glassmorphism UI)
├── packages/
│   ├── database/            # Prisma Schema and Client
│   ├── scanner-core/        # Core Risk Engine & Analysis Logic
│   ├── security-rules/      # Extensible Security Rules & Threat Signatures
│   └── shared/              # Shared Types (Zod) and Utilities
└── workers/
    └── scanner/             # Node.js Worker consuming BullMQ Jobs
```

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/en/) (v20+)
- [Docker](https://www.docker.com/) & Docker Compose
- Git

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/mrajaysingh/KineticScan_V1.git
   cd KineticScan_V1
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Start the Database & Redis Containers:**
   ```bash
   npm run dev:db
   # This runs: docker-compose up -d (starts PostgreSQL and Redis locally)
   ```

4. **Initialize the Database:**
   ```bash
   npm run db:push
   npm run db:generate
   ```

5. **Start the Application Services:**
   You need two terminal windows to run both the web app and the background worker.
   
   *Terminal 1 (Web Frontend):*
   ```bash
   npm run dev:web
   ```
   
   *Terminal 2 (Scanner Worker):*
   ```bash
   npm run dev:worker
   ```

6. **Open your browser:** Navigate to `http://localhost:3000`

## 🌍 Production Deployment

KineticScan comes with an out-of-the-box automated deployment script (`deploy.sh`) designed for fresh AWS EC2 Ubuntu instances.

1. Point your domain to your EC2 Elastic IP.
2. Push your code to the `main` branch of this repository.
3. SSH into your EC2 instance and run the deploy script:
   ```bash
   bash deploy.sh
   ```
The script will automatically install Docker, pull the code, build optimized production images, configure an Nginx reverse proxy with SSE support, and secure it with a Let's Encrypt SSL certificate!

## 🤝 Contributing

We welcome contributions from the community! KineticScan is designed to be highly extensible.

### How to Contribute:
1. **Fork the Repository**
2. **Create a Feature Branch** (`git checkout -b feature/AmazingFeature`)
3. **Commit your Changes** (`git commit -m 'Add some AmazingFeature'`)
4. **Push to the Branch** (`git push origin feature/AmazingFeature`)
5. **Open a Pull Request**

### Areas for Contribution:
- **New Scanning Engines:** Have a script to check for exposed S3 buckets or open ports? Add it to `packages/scanner-core`!
- **UI/UX Improvements:** Help refine the Next.js frontend, micro-animations, or reporting capabilities.
- **Rulesets:** Expand the threat signatures in `packages/security-rules`.

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---
<div align="center">
  <b>Built with ❤️ by Skyber and the Open Source Community</b>
</div>
