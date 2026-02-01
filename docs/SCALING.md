# Scaling the LLM Service with Sticky Sessions (YARP Configuration)

## Overview

This document provides guidance on implementing sticky sessions (session affinity) for horizontally scaling the LLM Service using YARP's built-in load balancing capabilities in the existing ASP.NET Core BFF (Backend for Frontend).

## Current Architecture

```
┌────────────────┐       ┌─────────────────────────────────────┐       ┌─────────────────┐
│    Frontend    │──────▶│     ASP.NET Core Backend (BFF)      │──────▶│   LLM Service   │
│  React + Vite  │       │                                     │       │    (FastAPI)    │
│ :3000 (HTTPS)  │       │  • Authentication                   │       │     :8000       │
└────────────────┘       │  • YARP Reverse Proxy ◀── HERE      │       └─────────────────┘
                         │  • /api/llm/* → llm-cluster         │
                         │  • /ws/* → llm-cluster              │
                         │                                     │
                         │  :5000 (HTTP) / :5001 (HTTPS)       │
                         └─────────────────────────────────────┘
```

## Why Sticky Sessions?

When scaling to multiple LLM Service instances, two features require client-instance affinity:

1. **WebSocket Connections**: Long-lived WebSocket connections for streaming must maintain a persistent connection to a single instance.

2. **Operation Registry**: The in-memory `asyncio.Event`-based coordination in `llm_service/app/core/operation_registry.py` between concurrent operations only works if both operations land on the same instance.

## Implementation

### Update appsettings.json

Add session affinity and load balancing configuration to the existing YARP cluster:

```json
{
  "ReverseProxy": {
    "Routes": {
      "llm-route": {
        "ClusterId": "llm-cluster",
        "Match": {
          "Path": "/api/llm/{**catch-all}"
        },
        "Transforms": [
          {
            "PathPattern": "/api/llm/{**catch-all}"
          }
        ]
      },
      "llm-websocket-route": {
        "ClusterId": "llm-cluster",
        "Match": {
          "Path": "/ws/{**catch-all}"
        },
        "Transforms": [
          {
            "PathPattern": "/ws/{**catch-all}"
          }
        ]
      }
    },
    "Clusters": {
      "llm-cluster": {
        "LoadBalancingPolicy": "RoundRobin",
        "SessionAffinity": {
          "Enabled": true,
          "Policy": "Cookie",
          "FailurePolicy": "Redistribute",
          "AffinityKeyName": "LLM.Affinity",
          "Cookie": {
            "Domain": null,
            "Expiration": "04:00:00",
            "HttpOnly": true,
            "IsEssential": true,
            "MaxAge": "04:00:00",
            "Path": "/",
            "SameSite": "Strict",
            "SecurePolicy": "SameAsRequest"
          }
        },
        "HealthCheck": {
          "Active": {
            "Enabled": true,
            "Interval": "00:00:10",
            "Timeout": "00:00:05",
            "Policy": "ConsecutiveFailures",
            "Path": "/health"
          },
          "Passive": {
            "Enabled": true,
            "Policy": "TransportFailure",
            "ReactivationPeriod": "00:00:30"
          }
        },
        "Destinations": {
          "llm-service-1": {
            "Address": "http://localhost:8000"
          },
          "llm-service-2": {
            "Address": "http://localhost:8001"
          },
          "llm-service-3": {
            "Address": "http://localhost:8002"
          }
        }
      }
    }
  }
}
```

### Key Configuration Explained

| Setting | Value | Purpose |
|---------|-------|---------|
| `LoadBalancingPolicy` | `"RoundRobin"` | Distributes new sessions evenly across instances |
| `SessionAffinity.Enabled` | `true` | Enables sticky sessions |
| `SessionAffinity.Policy` | `"Cookie"` | Uses encrypted cookie to track affinity |
| `FailurePolicy` | `"Redistribute"` | If target instance is down, route to healthy one |
| `AffinityKeyName` | `"LLM.Affinity"` | Cookie name for session affinity |
| `HealthCheck.Active` | Enabled | Actively probes `/health` endpoint |
| `HealthCheck.Passive` | Enabled | Marks destinations unhealthy on transport failures |

### Session Affinity Policies

YARP offers four built-in policies:

| Policy | Description | Best For |
|--------|-------------|----------|
| `Cookie` | Encrypted cookie (Data Protection) | **Recommended** - Secure, works with browsers |
| `HashCookie` | Hashed cookie | Simpler, less secure |
| `ArrCookie` | Azure ARR-compatible cookie | Azure deployments |
| `CustomHeader` | Encrypted header value | API clients without cookie support |

### Failure Policies

| Policy | Behavior |
|--------|----------|
| `Redistribute` | Route to any healthy destination (recommended) |
| `Return503` | Return 503 Service Unavailable |

## How It Works

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Request Flow                                    │
└─────────────────────────────────────────────────────────────────────────────┘

First Request (No Affinity Cookie):
──────────────────────────────────────
Client ──▶ YARP ──▶ Load Balancer (RoundRobin) ──▶ llm-service-2
                                                        │
                        ◀── Response + Set-Cookie: LLM.Affinity=<encrypted:llm-service-2>

Subsequent Requests (With Affinity Cookie):
──────────────────────────────────────────────
Client ──▶ YARP ──▶ Affinity Resolution ──▶ llm-service-2 (same instance!)
  │
  └── Cookie: LLM.Affinity=<encrypted:llm-service-2>

If llm-service-2 is Unhealthy:
──────────────────────────────────
Client ──▶ YARP ──▶ Affinity Resolution ──▶ FAIL ──▶ Redistribute ──▶ llm-service-1
                                                                            │
                        ◀── Response + Set-Cookie: LLM.Affinity=<encrypted:llm-service-1>
```

## Running Multiple LLM Service Instances

### Option A: Different Ports (Development)

Run multiple instances on different ports:

```bash
# Terminal 1
cd llm_service
INSTANCE_ID=llm-1 PORT=8000 python main.py

# Terminal 2
cd llm_service
INSTANCE_ID=llm-2 PORT=8001 python main.py

# Terminal 3
cd llm_service
INSTANCE_ID=llm-3 PORT=8002 python main.py
```

Update `llm_service/app/core/config.py` to read PORT from environment:

```python
class Settings(BaseSettings):
    # ... existing settings ...
    PORT: int = 8000
```

Update `llm_service/main.py` to use the configured port:

```python
if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,  # Use configured port
        reload=settings.DEBUG
    )
```

### Option B: Docker Compose (Production)

```yaml
# deployment/docker-compose.yml
version: "3.8"

services:
  llm-service-1:
    image: learntree/llm-service:latest
    environment:
      - INSTANCE_ID=llm-1
      - PORT=8000
    ports:
      - "8000:8000"
    networks:
      - learntree

  llm-service-2:
    image: learntree/llm-service:latest
    environment:
      - INSTANCE_ID=llm-2
      - PORT=8000
    ports:
      - "8001:8000"
    networks:
      - learntree

  llm-service-3:
    image: learntree/llm-service:latest
    environment:
      - INSTANCE_ID=llm-3
      - PORT=8000
    ports:
      - "8002:8000"
    networks:
      - learntree

networks:
  learntree:
    driver: bridge
```

## Optional: Instance ID Header for Debugging

Add a middleware to identify which instance handled each request:

```python
# Add to llm_service/main.py
import os

INSTANCE_ID = os.environ.get("INSTANCE_ID", "unknown")

@app.middleware("http")
async def add_instance_header(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Instance-ID"] = INSTANCE_ID
    return response
```

## Health Check Endpoint

The LLM service already has a health endpoint. YARP will use it:

```python
# llm_service/app/routes/health.py
@router.get("/health")
async def health_check():
    return {"status": "healthy"}
```

## Failover Behavior

When an instance becomes unhealthy:

1. **Active health check** detects failure (probes `/health` every 10s)
2. **Passive health check** marks unhealthy on transport failures
3. YARP's `Redistribute` policy routes to a healthy instance
4. Client receives new affinity cookie for the healthy instance

```
Failover Timeline:
─────────────────────────────────────────────────────────────────────
t=0    Client starts graph init on llm-service-1
t=1    llm-service-1 crashes
t=10   Health check marks llm-service-1 unhealthy
t=11   Client's chat init → affinity fails → Redistribute → llm-service-2
t=12   Chat init waits for graph_init event (never arrives on this instance)
t=30   Timeout → Client receives error, can retry full operation
─────────────────────────────────────────────────────────────────────
```

This is acceptable for rare failure scenarios.

## Files to Modify

| File | Changes |
|------|---------|
| `backend/learntree.api/appsettings.json` | Add SessionAffinity, LoadBalancing, HealthCheck config |
| `backend/learntree.api/appsettings.Development.json` | Same changes for development |
| `llm_service/app/core/config.py` | Add `PORT` setting (optional) |
| `llm_service/main.py` | Use configured port, add instance header (optional) |

## Testing

### 1. Start Multiple LLM Instances

```bash
# In separate terminals
INSTANCE_ID=llm-1 PORT=8000 python main.py
INSTANCE_ID=llm-2 PORT=8001 python main.py
```

### 2. Start Backend

```bash
cd backend/learntree.api
dotnet run
```

### 3. Test Sticky Sessions

```bash
# First request - no cookie, gets assigned to an instance
curl -c cookies.txt -b cookies.txt http://localhost:5000/api/llm/health -I

# Check the affinity cookie
cat cookies.txt | grep LLM.Affinity

# Subsequent requests - should hit same instance
for i in {1..5}; do
  curl -c cookies.txt -b cookies.txt http://localhost:5000/api/llm/health -I | grep X-Instance-ID
done
# All should show same instance
```

### 4. Test Failover

```bash
# Stop one instance (Ctrl+C on terminal running llm-service-1)

# Make request - should be redistributed to healthy instance
curl -c cookies.txt -b cookies.txt http://localhost:5000/api/llm/health -I | grep X-Instance-ID
# Should show llm-2
```

## Configuration Reference

| Setting | Recommended Value | Rationale |
|---------|-------------------|-----------|
| `LoadBalancingPolicy` | `RoundRobin` | Even distribution of new sessions |
| `SessionAffinity.Policy` | `Cookie` | Encrypted, secure, browser-compatible |
| `FailurePolicy` | `Redistribute` | Graceful failover to healthy instances |
| `Cookie.MaxAge` | `04:00:00` | 4 hours - covers typical user session |
| `HealthCheck.Interval` | `00:00:10` | 10 seconds between health probes |
| `HealthCheck.Timeout` | `00:00:05` | 5 second timeout for health check |

## Summary

This setup provides:

- **Horizontal scaling** using YARP's built-in load balancing
- **Sticky sessions** via encrypted cookie affinity
- **Automatic failover** with active and passive health checks
- **Zero additional infrastructure** - uses existing ASP.NET Core BFF

The existing `llm_service/app/core/operation_registry.py` implementation works unchanged because YARP's session affinity ensures all related requests hit the same LLM service instance.

## Scaling Strategy: Single VM vs. Multiple VMs

### Context: LLM Service Workload Characteristics

The LLM Service is a **FastAPI application** that:
1. Makes **I/O-bound calls** to external LLM APIs (OpenAI, Anthropic, etc.)
2. Performs **CPU-light processing** (JSON parsing, BAML orchestration)
3. Maintains **WebSocket connections** for streaming
4. Holds **in-memory state** (operation registry events)

### Option A: Multiple Instances on Single VM

```
┌─────────────────────────────────────────────────────────┐
│                    Single VM (8 cores)                   │
│                                                          │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐     │
│  │ llm-service  │ │ llm-service  │ │ llm-service  │     │
│  │    :8000     │ │    :8001     │ │    :8002     │     │
│  │  (2 cores)   │ │  (2 cores)   │ │  (2 cores)   │     │
│  └──────────────┘ └──────────────┘ └──────────────┘     │
│                                                          │
│  Shared: Memory, Network, Disk I/O                       │
└─────────────────────────────────────────────────────────┘
```

**Pros:**
- Lower infrastructure cost (fewer VMs)
- No network latency between instances
- Simpler deployment and monitoring
- Efficient resource sharing for I/O-bound workloads

**Cons:**
- Single point of failure (VM dies = all instances die)
- Resource contention under heavy load
- Python GIL limits true parallelism within each instance
- Harder to scale beyond VM's physical limits

### Option B: One Instance per VM

```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   VM 1 (2 core) │  │   VM 2 (2 core) │  │   VM 3 (2 core) │
│                 │  │                 │  │                 │
│  ┌───────────┐  │  │  ┌───────────┐  │  │  ┌───────────┐  │
│  │llm-service│  │  │  │llm-service│  │  │  │llm-service│  │
│  │   :8000   │  │  │  │   :8000   │  │  │  │   :8000   │  │
│  └───────────┘  │  │  └───────────┘  │  │  └───────────┘  │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

**Pros:**
- True fault isolation (one VM failure doesn't affect others)
- Independent scaling (add/remove VMs)
- No resource contention
- Better for compliance/security isolation

**Cons:**
- Higher infrastructure cost
- Network latency between VMs
- More complex orchestration
- Underutilized resources if workload is I/O-bound

### Python GIL and Multi-Core Efficiency

Python has the **Global Interpreter Lock (GIL)**, which means:
- Only one thread executes Python bytecode at a time
- Multiple cores **don't help** for CPU-bound Python code
- Multiple cores **do help** for I/O-bound async code (like ours)

#### Why AsyncIO + Uvicorn Works Well

The LLM Service uses **asyncio** with **Uvicorn**:

```python
# When a request waits for OpenAI API response:
response = await openai_client.chat.completions.create(...)
#          ^^^^^
# During this await, the event loop handles OTHER requests
# This is I/O-bound concurrency, not CPU parallelism
```

**Key insight**: A single Python process with asyncio can handle **thousands of concurrent I/O-bound requests** on a single core because it's not doing CPU work while waiting for API responses.

#### Uvicorn Workers Caveat

Uvicorn can spawn multiple worker processes:

```bash
uvicorn main:app --workers 4  # 4 separate Python processes
```

Each worker:
- Has its own GIL (no contention)
- Has its own memory space
- Has its own operation registry (⚠️ problem!)

**Problem**: With multiple Uvicorn workers, the in-memory operation registry doesn't work because workers don't share memory. This is why YARP sticky sessions are essential - they ensure a user's requests always hit the same worker/instance.

### Recommended Scaling Tiers

#### Development / Low Traffic
**Single VM, single instance** (or 2 instances for testing sticky sessions)
- Simple, cost-effective
- Sufficient for I/O-bound workload

#### Production / Medium Traffic
**Single VM, 2-4 instances** (on different ports)
- Utilize multiple cores efficiently
- Fault tolerance within the VM
- YARP load balances across instances

```
┌─────────────────────────────────────────┐
│           VM (4-8 cores)                │
│                                         │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │ :8000   │ │ :8001   │ │ :8002   │   │
│  │ (async) │ │ (async) │ │ (async) │   │
│  └─────────┘ └─────────┘ └─────────┘   │
│                                         │
│  Each instance: 1 Uvicorn worker        │
│  Total: 3 async event loops             │
└─────────────────────────────────────────┘
```

#### Production / High Traffic
**Multiple VMs, 2-4 instances per VM**
- Horizontal scaling for true fault isolation
- Geographic distribution possible
- Each VM handles a portion of users

```
┌─────────────────────┐    ┌─────────────────────┐
│   VM 1 (Zone A)     │    │   VM 2 (Zone B)     │
│  ┌─────┐ ┌─────┐    │    │  ┌─────┐ ┌─────┐    │
│  │:8000│ │:8001│    │    │  │:8000│ │:8001│    │
│  └─────┘ └─────┘    │    │  └─────┘ └─────┘    │
└─────────────────────┘    └─────────────────────┘
```

### Optimal Instances Per VM

| VM Cores | Recommended Instances | Rationale |
|----------|----------------------|-----------|
| 1-2      | 1                    | Overhead not worth it |
| 4        | 2-3                  | Leave 1 core for OS/network |
| 8        | 4-6                  | Diminishing returns beyond |
| 16+      | 6-8                  | Consider splitting into multiple VMs |

**Rule of thumb**: For I/O-bound Python services, **1 instance per 1-2 cores** is reasonable. Beyond 4-6 instances per VM, you're better off adding another VM for fault isolation.

### Comparison Summary

| Factor | Single VM, Multiple Instances | Multiple VMs |
|--------|------------------------------|--------------|
| **Cost** | Lower | Higher |
| **Fault isolation** | Weak (VM is SPOF) | Strong |
| **Latency** | Lower (no network hop) | Higher |
| **Scaling ceiling** | VM's physical limits | Unlimited |
| **Operational complexity** | Lower | Higher |
| **Best for** | Dev, staging, low-medium traffic | Production, high traffic |

**Recommendation for LearnTree**: Start with **2-3 instances on a single VM**. This is cost-effective, handles I/O-bound workloads well, and YARP's sticky sessions ensure the operation registry works correctly. Scale to multiple VMs when you need fault isolation or exceed the single VM's capacity.

## Sources

- [YARP Session Affinity | Microsoft Learn](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/servers/yarp/session-affinity)
- [YARP Session Affinity Documentation](https://microsoft.github.io/reverse-proxy/articles/session-affinity.html)
