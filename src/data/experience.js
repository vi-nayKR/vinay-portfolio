export const experienceData = {
  experiences: [
    {
      company: 'Medha Innovations',
      slug: 'medha-innovations',
      stat: 'Go Backend · 21 Domains',
      note: 'Founding Full-Stack Engineer · Udyam MSME',
      period: 'Mar 2026 – Present',
      type: 'Startup',
      highlights: [
        'Co-designed full-stack booking platform across web (Angular/TS), mobile, and admin surfaces backed by a 21-domain Go (Chi, pgx) and PostgreSQL modular monolith.',
        'Implemented PostgreSQL transaction propagation and event-row locking for atomic booking confirmations, with PostGIS spatial discovery and Redis Pub/Sub WebSockets.',
        'Automated multi-environment CI/CD and GitOps on Kubernetes (k3s) with AWS (S3, IAM, CloudWatch), Sealed Secrets, and Traefik ingress.',
      ],
      tags: ['Go', 'Angular', 'PostgreSQL', 'PostGIS', 'Redis', 'Kubernetes', 'AWS', 'Docker'],
    },
    {
      company: 'Liminal Custody',
      slug: 'liminal-custody',
      stat: 'Sub-10ms Reads · Custody APIs',
      note: 'Software Engineer - Full Stack · First Answer India',
      period: 'Nov 2025 – Mar 2026',
      type: 'Professional',
      highlights: [
        'Spearheaded Node.js-to-Go modernization of the Bitcoin input-resolution service, replacing 2,000+ redundant RPC calls per large block with indexed UTXO lookups achieving sub-10 ms reads.',
        'Developed REST APIs and Angular (2+) workflows for custody policy: TRM Labs address screening, Travel Rule checks, and transfer velocity limits using Reactive Forms and RxJS.',
        'Implemented Redis-cached policy evaluation with short-circuit rules, atomic DB transactions, cross-chain quote caching across 4 EVM networks, and tenant RBAC / step-up 2FA on AWS.',
      ],
      tags: ['Go', 'Angular', 'Node.js', 'PostgreSQL', 'Redis', 'Auth0', 'AWS', 'Docker'],
    },
    {
      company: 'Light & Wonder',
      slug: 'light-and-wonder-employment',
      stat: '700+ E2E Tests · C# & Go',
      note: 'Senior Associate Software Engineer · LNW India',
      period: 'Mar 2023 – Jul 2025',
      type: 'Professional',
      highlights: [
        'Promoted from Full-Stack Intern & Associate SE; developed Angular (2+) screens and C#/ASP.NET Core Web APIs with SQL Server for Cage-Credit financial workflows and settlements.',
        'Built high-throughput Go telemetry-ingestion microservices and C#/.NET Core APIs for CONNEXUS, tracking real-time slot-machine status and player usage across casino floor hardware.',
        'Authored 700+ Cypress E2E automation tests in CI/CD and resolved a critical Angular/RxJS WebSocket subscription memory leak causing machines to hang after ~1 hour of continuous play.',
      ],
      tags: ['C# / .NET Core', 'Angular', 'Go', 'SQL Server', 'Azure', 'Cypress', 'WebSockets', 'RxJS'],
    },
  ],
};
