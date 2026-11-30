export const skillsData = {
  categories: [
    {
      name: 'Primary Stack (Go & Angular)',
      icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.75 6.75C4.75 5.64543 5.64543 4.75 6.75 4.75H17.25C18.3546 4.75 19.25 5.64543 19.25 6.75V17.25C19.25 18.3546 18.3546 19.25 17.25 19.25H6.75C5.64543 19.25 4.75 18.3546 4.75 17.25V6.75Z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8.75 12H15.25M12 8.75V15.25"/></svg>`,
      skills: ['Go (Chi, pgx, gRPC)', 'Goroutines & Channels', 'Angular (2+)', 'TypeScript', 'RxJS & State Management', 'Reactive Forms'],
    },
    {
      name: 'Backend & Event Messaging',
      icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"/></svg>`,
      skills: ['C# / ASP.NET Core', 'Node.js (Express.js)', 'REST APIs (RFC 7807)', 'WebSockets', 'NATS JetStream', 'Microservices'],
    },
    {
      name: 'Databases & Caching',
      icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"/></svg>`,
      skills: ['PostgreSQL (pgx)', 'PostGIS & Keyset Pagination', 'Row-Level Locking & ACID', 'SQL Server (SSMS)', 'Stored Procs & Triggers', 'Redis (Pub/Sub & Streams)'],
    },
    {
      name: 'Cloud & Kubernetes',
      icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 00-9.78 2.096A4.001 4.001 0 003 15z"/></svg>`,
      skills: ['AWS (S3, IAM, ECS, ALB)', 'AWS CloudWatch', 'Docker', 'Kubernetes (k3s)', 'Traefik Ingress', 'Linux'],
    },
    {
      name: 'GitOps, CI/CD & Observability',
      icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>`,
      skills: ['Argo CD (GitOps)', 'GitHub Actions', 'GitLab CI/CD', 'Kustomize', 'OpenTelemetry', 'Prometheus & Grafana'],
    },
    {
      name: 'Security & Reliability',
      icon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>`,
      skills: ['RS256 JWT & RBAC', 'Auth0 & Step-Up 2FA', 'Sealed Secrets', 'NetworkPolicies', 'Conftest / Rego', 'Structured slog Logging'],
    },
  ],
  extraTags: ['Go Context', 'Protobuf / gRPC', 'Transactional Outbox', 'Idempotency Keys', 'Quorum Approvals', 'EVM Quote Caching', 'Chaos Playbooks', '99.5% SLO Probes', 'Bash', 'IEEE Published'],
};
