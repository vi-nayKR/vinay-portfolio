export const portfolioData = {
  profile: {
    firstName: 'Vinay',
    name: 'Vinay K R',
    role: 'Full Stack Engineer',
    location: 'Bengaluru, India',
    summary:
      'Full Stack Engineer with 3.5+ years of experience building high-concurrency Go (Golang), Node.js, and .NET backends, distributed systems, and enterprise React and Angular (2+) web applications across fintech, regulated gaming, and SaaS.',
    stackHighlight: [
      'Go (Golang)',
      'Node.js',
      'C# / .NET',
      'React',
      'Angular',
      'PostgreSQL',
      'Redis',
      'Kubernetes',
      'AWS',
    ],
    avatarDark: '/images/avatar.webp',
    avatarLight: '/images/avatar-light.webp',
    avatarFallback: '/images/avatar.png',
    resumeUrl: '/resumes/Vinay_KR_Resume.pdf',
    resumePreview: '/resumes/pages/page-1.png',
    resumeUpdated: 'Dec 2026',
  },

  metrics: [
    { value: '3.5+ yrs', label: 'Engineering experience' },
    { value: '21 domains', label: 'Go modular monolith' },
    { value: '<300 ms', label: 'p95 REST latency' },
    { value: '7 drills', label: 'K8s chaos playbooks' },
  ],

  skills: [
    {
      title: 'Frontend',
      items: [
        'React',
        'Angular (2+)',
        'TypeScript',
        'JavaScript (ES6+)',
        'RxJS',
        'Reactive Forms',
        'Route Guards & Interceptors',
        'HTML5',
        'CSS3',
      ],
    },
    {
      title: 'Backend & Distributed Systems',
      items: [
        'Go (Chi, pgx, gRPC)',
        'Goroutines & Channels',
        'Node.js (Express.js)',
        'C# / ASP.NET Core Web API',
        'REST APIs',
        'WebSockets',
        'NATS JetStream',
        'Microservices',
      ],
    },
    {
      title: 'Databases, Caching & Security',
      items: [
        'PostgreSQL (PostGIS)',
        'Row-Level Locking & ACID',
        'Keyset Pagination',
        'SQL Server (SSMS)',
        'Redis (Pub/Sub, Locks, Nonces)',
        'Auth0 (JWT, Step-Up 2FA, RBAC)',
        'Azure Key Vault',
      ],
    },
    {
      title: 'Cloud, DevOps & Observability',
      items: [
        'AWS (S3, IAM, CloudWatch, ECS, ALB)',
        'Docker',
        'Kubernetes (k3s)',
        'Argo CD (GitOps)',
        'GitHub Actions',
        'GitLab CI/CD',
        'Kustomize',
        'OpenTelemetry',
        'Prometheus & Grafana',
        'Linux',
      ],
    },
  ],

  experience: [
    {
      company: 'Medha Innovations',
      meta: 'Udyam Registered MSME',
      role: 'Founding Full-Stack Engineer',
      period: 'Mar 2026 – Nov 2026',
      location: 'Bengaluru, India',
      bullets: [
        'Architected a 21-domain Go modular monolith (Chi, pgx, ~49.5K LOC) and Angular / TypeScript interfaces across ~50 SQL migrations with domain interfaces, slog logging, RFC 7807 errors, and RS256 JWT RBAC.',
        'Built a context-propagated PostgreSQL transaction executor with row-level locking preventing double bookings, plus PostGIS (GIST) spatial discovery and keyset pagination sustaining <300 ms p95 REST latency.',
        'Engineered a scalable WebSocket chat gateway using Go goroutines, bounded worker pools, graceful shutdown, and Redis Pub/Sub fan-out across pods, paired with Angular Reactive Forms & RxJS streams.',
        'Automated multi-environment CI/CD & GitOps via GitHub Actions, Docker, Kustomize, and Argo CD on Kubernetes (k3s), Sealed Secrets, default-deny NetworkPolicies, and Traefik.',
      ],
      tags: ['Go', 'Angular', 'PostgreSQL/PostGIS', 'Redis', 'Kubernetes (k3s)', 'Argo CD', 'Kustomize'],
    },
    {
      company: 'Liminal Custody',
      meta: 'First Answer India Services Pvt Ltd',
      role: 'Software Engineer - Full Stack',
      period: 'Nov 2025 – Mar 2026',
      location: 'Bengaluru, India',
      bullets: [
        'Engineered distributed MPC threshold signing across Node.js (liminal-node-api), LiminalJs, and @lmnl/cloudsigner with Azure Key Vault (ECDSA EVM/BTC, EdDSA Solana/Stellar), using Redis TTL session locks and idempotent rounds.',
        'Built a short-circuiting Firewall Policy Engine (Node.js + Angular) evaluating per-org/wallet rules (allow/blocklists, velocity limits, IP/time/geo rules, FATF Travel Rule, async TRM Labs risk screening with fallback timeouts) with Redis caching.',
        'Implemented layered multi-tenant Auth0 JWT middleware (AsyncLocalStorage context, composable RBAC & IP allowlist guards) with Redis nonce replay protection for step-up 2FA, plus Angular guards, interceptors, and RxJS BehaviorSubject org switching.',
      ],
      tags: ['Node.js', 'Angular', 'TypeScript', 'Redis', 'Auth0', 'Azure Key Vault', 'RxJS'],
    },
    {
      company: 'Light & Wonder',
      meta: 'Promoted from Associate SE & Full-Stack Intern',
      role: 'Senior Associate Software Engineer',
      period: 'Mar 2023 – Jul 2025',
      location: 'Bengaluru, India',
      bullets: [
        'Built high-throughput Go (Golang) telemetry-ingestion services and C# / .NET Core APIs for CONNEXUS, a real-time slot-machine tracking platform collecting status and usage events across casino floor hardware.',
        'Developed C# / ASP.NET Core Web APIs for Engage, a cross-platform player management application powering player onboarding, profile management, and unified workflows across slot machines and table games.',
        'Led frontend modernization migrating legacy Angular applications to React for 2 enterprise clients, rebuilding modular reusable UI components, routing, state management, and REST API integrations.',
        'Diagnosed and resolved a critical Angular / RxJS WebSocket subscription memory leak causing slot-machine terminals to hang after ~1 hour of operation, restoring multi-day hardware uptime.',
      ],
      tags: ['Go', 'C# / .NET Core', 'React', 'Angular', 'SQL Server', 'RxJS', 'WebSockets'],
    },
  ],

  projects: [
    {
      title: 'Distributed Payments & Ledger Engine',
      category: 'backend',
      badge: 'Go · gRPC · Ledger',
      summary:
        'Engineered a double-entry ledger microservice in Go using gRPC protobuf contracts, PostgreSQL row-locked ACID transactions, transactional outbox streaming over NATS JetStream, and Redis idempotency keys in Docker.',
      stack: ['Go', 'PostgreSQL', 'Redis', 'gRPC', 'NATS JetStream', 'Docker'],
      links: [{ label: 'GitHub', url: 'https://github.com/vi-nayKR/payments' }],
    },
    {
      title: 'Cloud-Native Kubernetes Resilience Suite',
      category: 'cloud',
      badge: 'Kubernetes · SRE',
      summary:
        'Built a cloud-native reliability suite in Go & Bash enforcing Conftest/Rego admission/manifest guardrails on Kustomize overlays, 99.5% SLO health probes, and 7 automated Kubernetes chaos/failure recovery playbooks.',
      stack: ['Go', 'Kubernetes', 'Docker', 'Kustomize', 'Conftest/Rego', 'Bash'],
      links: [{ label: 'GitHub', url: 'https://github.com/vi-nayKR/k8s-resilience' }],
    },
    {
      title: 'Medha Platform & Infrastructure',
      category: 'fullstack',
      badge: 'Modular Monolith',
      summary:
        'Public reference snapshot of the 21-domain Go modular monolith (Chi, pgx), ~50 SQL migrations, PostGIS spatial discovery, Redis Pub/Sub WebSocket gateway, and two-node operational deployment baseline.',
      stack: ['Go', 'Angular', 'PostgreSQL/PostGIS', 'Redis', 'k3s', 'Argo CD'],
      links: [
        { label: 'API Snapshot', url: 'https://github.com/vi-nayKR/medha-platform-api' },
        { label: 'Infra Snapshot', url: 'https://github.com/vi-nayKR/medha-platform-infra' },
      ],
    },
    {
      title: 'Market-Data Terminal & ML Research',
      category: 'fullstack',
      badge: 'IEEE NMITCON 2023',
      summary:
        'Interactive Angular and FastAPI market-data terminal with Plotly visualizations and comparative ML forecasting workflows, linked to peer-reviewed IEEE NMITCON 2023 research.',
      stack: ['Angular', 'FastAPI', 'Plotly', 'ML'],
      links: [
        { label: 'GitHub', url: 'https://github.com/vi-nayKR/Data-Visualization-Of-Time-Tradable-Assets-Using-ML' },
        { label: 'Live Demo', url: 'https://data-visualization-of-time-tradable-assets-using-ml.medhainnovation2026.workers.dev/' },
      ],
    },
  ],

  education: {
    degree: 'B.E. in Computer Science & Engineering',
    school: 'Siddaganga Institute of Technology (SIT), Tumakuru',
    period: '2019 – 2023',
    cgpa: '8.65 / 10.0',
  },

  publication: {
    title: 'Data Visualisation of Time Tradable Assets Using Machine Learning',
    venue: 'IEEE NMITCON, 2023',
    doi: '10.1109/NMITCON58196.2023.10275962',
    summary:
      'Co-authored peer-reviewed IEEE paper analyzing ML forecasting and interactive visualization of time-tradable market assets, paired with an open-source Angular & FastAPI terminal.',
    thumbnail: '/images/research-terminal.png',
    links: [
      { label: 'IEEE DOI', url: 'https://doi.org/10.1109/NMITCON58196.2023.10275962' },
      { label: 'IEEE Xplore', url: 'https://ieeexplore.ieee.org/document/10275962' },
      { label: 'Repository', url: 'https://github.com/vi-nayKR/Data-Visualization-Of-Time-Tradable-Assets-Using-ML' },
    ],
  },

  leetcode: {
    profileUrl: 'https://leetcode.com/u/vi-nayKR/',
    liveUrl: 'https://raw.githubusercontent.com/vi-nayKR/vi-nayKR/main/assets/leetcode.json',
    snapshot: {
      solved: { All: 513, Easy: 163, Medium: 230, Hard: 120 },
      neetcode: { 'NEETCODE 250': { solved: 243, total: 250 } },
    },
  },

  contact: {
    email: 'vinayravindranatha@gmail.com',
    note: 'Based in Bengaluru, India · Open to full-stack, Go backend, and distributed systems engineering roles.',
    links: [
      { label: 'Email', value: 'vinayravindranatha@gmail.com', href: 'mailto:vinayravindranatha@gmail.com' },
      { label: 'GitHub', value: 'github.com/vi-nayKR', href: 'https://github.com/vi-nayKR', external: true },
      { label: 'LinkedIn', value: 'linkedin.com/in/vi-naykr', href: 'https://linkedin.com/in/vi-naykr', external: true },
      { label: 'X', value: 'x.com/vnay_kr', href: 'https://x.com/vnay_kr', external: true },
    ],
  },
};
