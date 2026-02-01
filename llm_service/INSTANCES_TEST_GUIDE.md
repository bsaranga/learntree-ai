# Testing Multiple LLM Service Instances with Sticky Sessions

This guide explains how to run and test multiple LLM service instances with YARP's sticky session load balancing.

## Prerequisites

- ASP.NET Core backend configured with YARP session affinity (see `docs/SCALING.md`)
- Python environment with dependencies installed

## Starting Multiple Instances

Open separate terminal windows and run each instance with a unique `INSTANCE_ID` and `PORT`:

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

## Starting the Backend

```bash
cd backend/learntree.api
dotnet run
```

The backend listens on port 5000 (HTTP) / 5001 (HTTPS) and proxies `/api/llm/*` and `/ws/*` routes to the LLM cluster.

## Testing Sticky Sessions

### 1. Verify Session Affinity

Make an initial request to get assigned to an instance:

```bash
curl -c cookies.txt -b cookies.txt http://localhost:5000/api/llm/health -I
```

Check the `X-Instance-ID` response header and the `LLM.Affinity` cookie:

```bash
cat cookies.txt | grep LLM.Affinity
```

### 2. Verify Consistent Routing

Subsequent requests with the same cookie should hit the same instance:

```bash
for i in {1..5}; do
  curl -s -c cookies.txt -b cookies.txt http://localhost:5000/api/llm/health -I | grep X-Instance-ID
done
```

All responses should show the same `X-Instance-ID` value.

### 3. Test Without Cookie (Round-Robin)

Requests without the affinity cookie are distributed via round-robin:

```bash
for i in {1..6}; do
  curl -s http://localhost:5000/api/llm/health -I | grep X-Instance-ID
done
```

You should see different instance IDs as requests are distributed.

### 4. Test Failover

Stop one instance (Ctrl+C) and make a request:

```bash
# After stopping llm-1
curl -c cookies.txt -b cookies.txt http://localhost:5000/api/llm/health -I | grep X-Instance-ID
```

YARP's `Redistribute` failure policy routes the request to a healthy instance and issues a new affinity cookie.

## Configuration Reference

| Setting | Value | Purpose |
|---------|-------|---------|
| `LoadBalancingPolicy` | `RoundRobin` | Distributes new sessions evenly |
| `SessionAffinity.Policy` | `Cookie` | Uses encrypted cookie for affinity |
| `FailurePolicy` | `Redistribute` | Routes to healthy instance on failure |
| `AffinityKeyName` | `LLM.Affinity` | Cookie name |
| `HealthCheck.Active.Path` | `/api/llm/health` | Health probe endpoint |
| `HealthCheck.Active.Interval` | `10s` | Time between health probes |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `INSTANCE_ID` | `unknown` | Identifier for this instance (shown in `X-Instance-ID` header) |
| `PORT` | `8000` | Port to listen on |

## Troubleshooting

### Requests not sticking to the same instance

- Ensure cookies are being sent (`-b cookies.txt`)
- Check that `LLM.Affinity` cookie exists in `cookies.txt`
- Verify the backend has session affinity enabled in `appsettings.json`

### Health checks failing

- Ensure all instances are running
- Verify `/api/llm/health` endpoint returns 200
- Check backend logs for health check failures

### Instance not receiving traffic

- Check the instance is running on the configured port
- Verify the destination address in `appsettings.json` matches
- Check for firewall or network issues
