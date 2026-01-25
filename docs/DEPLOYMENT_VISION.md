# Deployment Vision for LearnTree AI

## Executive Summary

For a bootstrapped startup running three services (ASP.NET Core, React, FastAPI) plus PostgreSQL with extensions, we recommend a **containerized deployment on DigitalOcean or Hetzner** using **Docker Compose** for initial scale, with a clear migration path to Kubernetes when needed.

---

## 1. Cloud Provider Recommendation

### Primary: **Hetzner Cloud** (Most Cost-Effective)

| Resource | Hetzner Price | DigitalOcean | AWS Equivalent |
|----------|---------------|--------------|----------------|
| 4 vCPU / 8GB RAM | €15/mo (~$16) | $48/mo | ~$70/mo |
| 8 vCPU / 16GB RAM | €30/mo (~$32) | $96/mo | ~$140/mo |
| Managed Load Balancer | €5/mo | $12/mo | ~$18/mo |
| 100GB Block Storage | €4/mo | $10/mo | ~$10/mo |

**Pros:**
- 3-4x cheaper than US providers
- EU data centers (GDPR compliance)
- No egress fees
- Excellent performance

**Cons:**
- No US data centers (can use Cloudflare CDN to mitigate latency)
- Smaller ecosystem

### Alternative: **DigitalOcean** (Better US presence)

Use if you need US data centers or prefer a larger ecosystem. Still 40-50% cheaper than AWS/GCP.

---

## 2. Architecture: Avoiding Vendor Lock-in

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Cloudflare (CDN + DNS)                          │
│                    (Free tier, DDoS protection, SSL)                    │
└─────────────────────────────────────┬───────────────────────────────────┘
                                      │
┌─────────────────────────────────────▼───────────────────────────────────┐
│                         Traefik (Reverse Proxy)                         │
│              - Auto SSL (Let's Encrypt)                                 │
│              - Path-based routing                                       │
│              - Load balancing                                           │
└────────┬─────────────────────┬─────────────────────┬────────────────────┘
         │                     │                     │
         ▼                     ▼                     ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│    Frontend     │  │    Backend      │  │   LLM Service   │
│  (React/Nginx)  │  │  (ASP.NET)      │  │   (FastAPI)     │
│   Container     │  │   Container     │  │   Container     │
└─────────────────┘  └────────┬────────┘  └────────┬────────┘
                              │                     │
                              └──────────┬──────────┘
                                         │
                    ┌────────────────────▼────────────────────┐
                    │           PostgreSQL 16                 │
                    │    + pgvector + Apache AGE              │
                    │         (Self-managed)                  │
                    └─────────────────────────────────────────┘
```

### Key Portability Decisions

| Component | Portable Choice | Avoid |
|-----------|-----------------|-------|
| Containers | Docker + Docker Compose | AWS ECS, Azure Container Apps |
| Database | Self-managed PostgreSQL | AWS RDS, Cloud SQL |
| Object Storage | MinIO (S3-compatible) | S3 directly |
| Secrets | Docker Secrets / SOPS | AWS Secrets Manager |
| IaC | Terraform + Ansible | CloudFormation, ARM |
| DNS | Cloudflare | Route53 |

---

## 3. Environment Strategy

### Three Environments with Resource Scaling

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Git Branch Strategy                          │
├─────────────────┬─────────────────┬─────────────────────────────────┤
│   development   │      qa         │          main                   │
│       ↓         │       ↓         │           ↓                     │
│    Auto-deploy  │  Manual trigger │     Manual approval             │
│       ↓         │       ↓         │           ↓                     │
│   dev.learntree │  qa.learntree   │      learntree.ai               │
└─────────────────┴─────────────────┴─────────────────────────────────┘
```

### Resource Allocation

| Environment | Server | Est. Cost/mo | Purpose |
|-------------|--------|--------------|---------|
| **Dev** | 2 vCPU / 4GB | $8-12 | Shared dev instance |
| **QA** | 2 vCPU / 4GB | $8-12 | Testing, stakeholder demos |
| **Prod** | 4 vCPU / 8GB | $16-32 | Production traffic |

**Total estimated infrastructure cost: ~$35-55/month** (excluding LLM API costs)

---

## 4. Deployment Tooling

### Infrastructure as Code

```
infrastructure/
├── terraform/
│   ├── modules/
│   │   ├── server/          # VM provisioning
│   │   ├── networking/      # VPC, firewall rules
│   │   └── dns/             # Cloudflare DNS
│   ├── environments/
│   │   ├── dev/
│   │   ├── qa/
│   │   └── prod/
│   └── backend.tf           # Terraform state (use Terraform Cloud free tier)
│
├── ansible/
│   ├── playbooks/
│   │   ├── setup-docker.yml
│   │   ├── deploy-app.yml
│   │   └── setup-monitoring.yml
│   └── inventory/
│       ├── dev
│       ├── qa
│       └── prod
│
└── docker/
    ├── docker-compose.yml        # Base compose
    ├── docker-compose.prod.yml   # Production overrides
    └── .env.example
```

### CI/CD: GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [development, main]
  workflow_dispatch:
    inputs:
      environment:
        type: choice
        options: [dev, qa, prod]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build and push images
        run: |
          docker build -t ghcr.io/${{ github.repository }}/frontend:${{ github.sha }} ./frontend
          docker build -t ghcr.io/${{ github.repository }}/backend:${{ github.sha }} ./backend
          docker build -t ghcr.io/${{ github.repository }}/llm-service:${{ github.sha }} ./llm_service
          docker push --all-tags ghcr.io/${{ github.repository }}

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.0.0
        with:
          host: ${{ secrets[format('{0}_HOST', env.ENVIRONMENT)] }}
          username: deploy
          key: ${{ secrets.DEPLOY_KEY }}
          script: |
            cd /opt/learntree
            docker compose pull
            docker compose up -d --remove-orphans
```

**Deployment time: ~3-5 minutes** from push to live.

---

## 5. Observability Stack

### Self-Hosted: Grafana Stack (Free, Portable)

```
┌─────────────────────────────────────────────────────────────────┐
│                    Grafana (Dashboards)                         │
│                    localhost:3001                               │
└───────────┬─────────────────┬─────────────────┬─────────────────┘
            │                 │                 │
┌───────────▼───────┐ ┌───────▼───────┐ ┌───────▼───────┐
│   Prometheus      │ │    Loki       │ │    Tempo      │
│   (Metrics)       │ │   (Logs)      │ │  (Traces)     │
└───────────────────┘ └───────────────┘ └───────────────┘
            ▲                 ▲                 ▲
            │                 │                 │
┌───────────┴─────────────────┴─────────────────┴───────────────┐
│                    OpenTelemetry Collector                     │
│              (Vendor-neutral telemetry pipeline)               │
└───────────┬─────────────────┬─────────────────┬───────────────┘
            │                 │                 │
      ┌─────▼─────┐     ┌─────▼─────┐     ┌─────▼─────┐
      │ Frontend  │     │  Backend  │     │LLM Service│
      │  (OTEL)   │     │  (OTEL)   │     │  (OTEL)   │
      └───────────┘     └───────────┘     └───────────┘
```

### Implementation

**ASP.NET Core (Backend):**
```csharp
// Program.cs
builder.Services.AddOpenTelemetry()
    .WithTracing(tracing => tracing
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddNpgsql()
        .AddOtlpExporter())
    .WithMetrics(metrics => metrics
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation()
        .AddOtlpExporter());
```

**FastAPI (LLM Service):**
```python
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter

FastAPIInstrumentor.instrument_app(app)
```

**React (Frontend):**
```typescript
import { WebTracerProvider } from '@opentelemetry/sdk-trace-web';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
```

### Key Dashboards

1. **Service Health** - Request rate, error rate, latency (RED metrics)
2. **LLM Costs** - Token usage, cost per request, model breakdown
3. **Database** - Query latency, connection pool, slow queries
4. **Infrastructure** - CPU, memory, disk, network

---

## 6. Database Strategy

### PostgreSQL with Extensions

Since we need pgvector and Apache AGE, managed databases won't work. Self-manage with:

```yaml
# docker-compose.yml
services:
  postgres:
    image: pgvector/pgvector:pg16
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-scripts:/docker-entrypoint-initdb.d
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    deploy:
      resources:
        limits:
          memory: 2G
```

**Backup Strategy:**
```bash
# Daily backup to S3-compatible storage (Backblaze B2 = $5/TB/mo)
pg_dump -Fc learntree | aws s3 cp - s3://backups/learntree-$(date +%Y%m%d).dump
```

---

## 7. Recommended Phased Approach

### Phase 1: MVP (Month 1-3) - ~$40/mo

- Single Hetzner CX31 (4 vCPU, 8GB) for all environments
- Docker Compose deployment
- Basic Grafana + Prometheus monitoring
- Manual deployments via SSH

### Phase 2: Scale (Month 4-6) - ~$80/mo

- Separate servers for prod vs dev/qa
- GitHub Actions CI/CD
- Full observability stack (Loki, Tempo)
- Automated backups

### Phase 3: Production Ready (Month 6+) - ~$150/mo

- Load balancer with health checks
- Database replication
- Horizontal scaling for LLM service
- Consider K3s if managing multiple replicas

---

## 8. Cost Summary

| Item | Monthly Cost |
|------|--------------|
| Prod Server (4 vCPU/8GB) | $16-32 |
| Dev/QA Server (2 vCPU/4GB) | $8-12 |
| Block Storage (100GB) | $4-5 |
| Backups (Backblaze B2) | $1-2 |
| Cloudflare | Free |
| GitHub Actions | Free (2000 min/mo) |
| **Infrastructure Total** | **~$35-55/mo** |
| LLM APIs (OpenAI/Anthropic) | Variable |

---

## 9. Quick Start Commands

```bash
# 1. Provision infrastructure
cd infrastructure/terraform/environments/dev
terraform init && terraform apply

# 2. Configure server
cd ../../ansible
ansible-playbook -i inventory/dev playbooks/setup-docker.yml

# 3. Deploy application
ansible-playbook -i inventory/dev playbooks/deploy-app.yml

# 4. Verify
curl https://dev.learntree.ai/health
```

---

## 10. Recommendation Summary

| Requirement | Solution |
|-------------|----------|
| Cost-effective | Hetzner Cloud (~70% cheaper than AWS) |
| No vendor lock-in | Docker + Terraform + OpenTelemetry |
| Deployment ease | Docker Compose + GitHub Actions |
| Observability | Grafana Stack (Prometheus/Loki/Tempo) |
| Multi-environment | Terraform workspaces + branch-based deploy |

---

## Next Steps

1. Create Dockerfiles for each service
2. Set up base `docker-compose.yml` for local development
3. Create Terraform modules for Hetzner infrastructure
4. Configure GitHub Actions workflows
5. Set up Grafana stack for observability
