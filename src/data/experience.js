export const experienceData = {
  experiences: [
    {
      company: 'Medha Innovations',
      slug: 'medha-innovations',
      stat: 'Go Monolith · 21 Domains',
      note: 'Founding Full-Stack Engineer · Udyam Registered MSME',
      period: 'Mar 2026 – Nov 2026',
      type: 'Startup',
      highlights: [
        'Architected a 21-domain Go (Chi, pgx, ~49.5K LOC) modular monolith and Angular/TypeScript web and admin interfaces across ~50 SQL migrations with RS256 JWT RBAC and RFC 7807 error contracts.',
        'Built a context-propagated PostgreSQL transaction executor with row-level locking, PostGIS spatial discovery, and a horizontally scalable Go WebSocket + Redis Pub/Sub chat gateway (<300 ms p95).',
        'Automated multi-environment CI/CD and GitOps pipelines via GitHub Actions, Docker, Kustomize, and Argo CD on Kubernetes (k3s) with AWS (S3, IAM), Sealed Secrets, NetworkPolicies, and Traefik.',
      ],
      tags: ['Go', 'Angular', 'PostgreSQL', 'PostGIS', 'Redis', 'Kubernetes', 'Argo CD', 'AWS'],
    },
    {
      company: 'Liminal Custody',
      slug: 'liminal-custody',
      stat: 'Sub-10ms Reads · Go & EVM',
      note: 'Software Engineer - Full Stack · First Answer India',
      period: 'Nov 2025 – Mar 2026',
      type: 'Professional',
      highlights: [
        'Spearheaded Node.js-to-Go modernization of the Bitcoin input-resolution microservice with concurrent Go workers and indexed UTXO lookups, cutting 1,742–2,124 RPC calls/block and 58–70h bottlenecks to sub-10 ms.',
        'Developed Angular (2+) policy workflows (Reactive Forms, RxJS, guards/interceptors) and REST APIs for a multi-tenant compliance engine (TRM Labs screening, FATF Travel Rule, velocity limits) with Redis caching.',
        'Implemented institutional quorum approvals, multi-tenant RBAC, Auth0 step-up 2FA, and Redis cross-chain quote caching across 4 EVM networks (Ethereum, Polygon, BSC, Base), deployed via Docker and CI/CD to AWS.',
      ],
      tags: ['Go', 'Angular', 'Node.js', 'PostgreSQL', 'Redis', 'Auth0', 'AWS', 'Docker'],
    },
    {
      company: 'Light & Wonder',
      slug: 'light-and-wonder-employment',
      stat: 'Go Telemetry · C# & Angular',
      note: 'Senior Associate Software Engineer · LNW India',
      period: 'Mar 2023 – Jul 2025',
      type: 'Professional',
      highlights: [
        'Promoted from Full-Stack Intern & Associate SE; built high-throughput Go telemetry-ingestion services and C#/.NET Core APIs for CONNEXUS tracking real-time slot-machine events across casino floor hardware.',
        'Developed C#/ASP.NET Core Web APIs, SQL Server stored procedures and triggers across 100+ tables (Servizio audit automation), and modular Angular (2+) interfaces for regulated Cage-Credit financial workflows.',
        'Diagnosed and resolved a critical Angular/RxJS WebSocket subscription memory leak causing slot-machine terminals to hang after ~1 hour of continuous operation, restoring multi-day hardware uptime.',
      ],
      tags: ['Go', 'Angular', 'C# / .NET Core', 'SQL Server', 'WebSockets', 'RxJS', 'TypeScript'],
    },
  ],
};
