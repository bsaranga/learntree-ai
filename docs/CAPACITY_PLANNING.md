# Capacity Planning for LearnTree AI

Capacity planning for a new application involves a mix of estimation, load testing, and iterative refinement. This document outlines a practical approach for determining cloud resource requirements.

---

## 1. Understand Your Workload Characteristics

### LearnTree's Services by Resource Profile

| Service | CPU Pattern | Memory Pattern | I/O Pattern |
|---------|-------------|----------------|-------------|
| **Frontend** (Nginx) | Very low | Low (~50-100MB) | Network I/O |
| **Backend** (ASP.NET) | Moderate, bursty | Moderate (~200-500MB) | DB connections |
| **LLM Service** (FastAPI) | Low (mostly waiting) | Moderate (~200-400MB) | Network I/O to LLM APIs |
| **PostgreSQL** | Query-dependent | **High** (caching) | Disk I/O |

**Key insight**: The LLM service is I/O-bound (waiting on OpenAI/Anthropic), not CPU-bound. The real bottleneck is likely PostgreSQL memory for pgvector operations.

---

## 2. Start with Baseline Estimates

### Rule of Thumb for Web Applications

```
Concurrent Users = (Requests/sec) × (Avg Response Time in seconds)
```

**Example calculation:**
- 100 daily active users
- Average 10 requests per session
- 2 sessions per day
- Peak hour = 20% of daily traffic

```
Daily requests = 100 × 10 × 2 = 2,000 requests/day
Peak hour = 400 requests/hour = ~0.11 requests/sec
```

At this scale, a single 2 vCPU / 4GB server handles everything easily.

### Memory Sizing Guidelines

| Component | Minimum | Recommended | Notes |
|-----------|---------|-------------|-------|
| ASP.NET Core | 128MB | 256-512MB | Per instance |
| FastAPI | 100MB | 200-400MB | Per worker |
| PostgreSQL | 256MB | **2-4GB** | shared_buffers = 25% of RAM |
| pgvector queries | +512MB | +1-2GB | Vector operations are memory-intensive |
| OS overhead | 256MB | 512MB | Linux + Docker |

**Minimum viable server**: 4GB RAM (tight), **8GB RAM** (comfortable)

---

## 3. Load Test Before Deploying

### Quick Load Testing Setup

```bash
# Install k6 (modern load testing tool)
brew install k6  # or download from k6.io

# Create a test script
cat > loadtest.js << 'EOF'
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 10 },   // Ramp up to 10 users
    { duration: '3m', target: 10 },   // Stay at 10 users
    { duration: '1m', target: 50 },   // Ramp up to 50 users
    { duration: '3m', target: 50 },   // Stay at 50 users
    { duration: '1m', target: 0 },    // Ramp down
  ],
};

export default function () {
  // Test your actual endpoints
  const res = http.get('https://localhost:3000/api/health');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}
EOF

# Run the test
k6 run loadtest.js
```

### What to Measure

| Metric | Target | Red Flag |
|--------|--------|----------|
| Response time (p95) | < 500ms | > 2s |
| Error rate | < 1% | > 5% |
| CPU usage | < 70% | > 90% sustained |
| Memory usage | < 80% | > 95% or OOM |
| DB connections | < pool max | Connection exhaustion |

---

## 4. Monitor and Measure in Production

### Add Resource Monitoring to Docker Compose

```yaml
services:
  cadvisor:
    image: gcr.io/cadvisor/cadvisor:latest
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
    ports:
      - "8080:8080"
```

### Key Metrics to Track

```bash
# Quick Docker stats
docker stats --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"

# Example output:
# NAME          CPU %     MEM USAGE / LIMIT
# backend       2.5%      245MiB / 512MiB
# llm-service   1.2%      180MiB / 512MiB
# frontend      0.1%      50MiB / 128MiB
# postgres      5.0%      1.2GiB / 2GiB
```

---

## 5. Capacity Planning Decision Tree

```
                    ┌─────────────────────────────┐
                    │   How many concurrent       │
                    │   users do you expect?      │
                    └─────────────┬───────────────┘
                                  │
          ┌───────────────────────┼───────────────────────┐
          │                       │                       │
          ▼                       ▼                       ▼
    < 50 users              50-500 users            500+ users
          │                       │                       │
          ▼                       ▼                       ▼
   ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
   │ 2 vCPU / 4GB │      │ 4 vCPU / 8GB │      │ 8 vCPU / 16GB│
   │   ~$8-12/mo  │      │  ~$16-32/mo  │      │  ~$32-64/mo  │
   │  All-in-one  │      │  All-in-one  │      │ + Separate DB│
   └──────────────┘      └──────────────┘      └──────────────┘
```

---

## 6. Practical Recommendation for LearnTree

### Start Here (Phase 1)

```yaml
# Hetzner CX22 or DigitalOcean Basic Droplet
Server: 2 vCPU / 4GB RAM / 40GB SSD
Cost: ~$8-12/month

# Resource limits in docker-compose.yml
services:
  frontend:
    deploy:
      resources:
        limits:
          memory: 128M
          cpus: '0.25'

  backend:
    deploy:
      resources:
        limits:
          memory: 512M
          cpus: '0.5'

  llm-service:
    deploy:
      resources:
        limits:
          memory: 512M
          cpus: '0.5'

  postgres:
    deploy:
      resources:
        limits:
          memory: 2G
          cpus: '1.0'
    environment:
      # PostgreSQL tuning for 2GB
      POSTGRES_SHARED_BUFFERS: 512MB
      POSTGRES_EFFECTIVE_CACHE_SIZE: 1536MB
      POSTGRES_WORK_MEM: 16MB
```

### Scale Triggers

Upgrade when you consistently see:

| Trigger | Action |
|---------|--------|
| CPU > 80% for 10+ min | Add vCPUs or scale horizontally |
| Memory > 85% | Increase RAM |
| DB query time > 500ms | Increase DB memory or add read replica |
| Response time p95 > 2s | Profile and optimize or scale |

---

## 7. Special Considerations for LearnTree

### pgvector Memory Requirements

Vector similarity search is memory-intensive:

```sql
-- Check your vector index size
SELECT pg_size_pretty(pg_relation_size('message_embedding_chunks_embedding_idx'));

-- Rule of thumb:
-- 1M vectors × 1536 dimensions × 4 bytes = ~6GB just for vectors
-- Plus index overhead (1.5-2x)
```

**For 10K-100K embeddings**: 2-4GB PostgreSQL memory is fine
**For 1M+ embeddings**: Consider 8GB+ or dedicated DB server

### LLM Service Scaling

Since it's I/O-bound, you can run multiple workers efficiently:

```yaml
llm-service:
  command: uvicorn main:app --workers 4
  deploy:
    resources:
      limits:
        memory: 1G  # 250MB per worker
        cpus: '1.0'
```

---

## 8. Summary

| Question | Answer |
|----------|--------|
| How much to start with? | 2 vCPU / 4GB minimum, 4 vCPU / 8GB comfortable |
| How to know if it's enough? | Load test locally, then monitor in production |
| When to scale up? | CPU > 80% or Memory > 85% sustained |
| Biggest bottleneck? | PostgreSQL memory (pgvector operations) |

**The practical approach**: Start with 4GB, set resource limits, monitor for 2-4 weeks, then adjust based on real data. Over-provisioning costs money; under-provisioning costs users.
