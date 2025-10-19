# LLM Service Integration Guide

## Overview

The LLM service is a FastAPI-based microservice that handles LLM operations for LearnTree AI. It's integrated with the ASP.NET Core backend using YARP (Yet Another Reverse Proxy), allowing the frontend to seamlessly call LLM endpoints through the main backend.

## Architecture

```
Frontend (React)
    ↓ HTTPS (port 3000)
    ↓
ASP.NET Core Backend (port 5000)
    ↓ YARP Reverse Proxy
    ↓ Request Interceptor (LlmRequestTransformer)
    ↓
FastAPI LLM Service (port 8000)
    ↓
PostgreSQL Database
```

## Request Flow

1. **Frontend Request**: `https://localhost:3000/api/llm/chat` (via fetch)
2. **ASP.NET Core**: Receives request at `http://localhost:5000/api/llm/chat`
3. **YARP Interceptor**:
   - Logs the request
   - Adds user authentication headers (`X-User-Id`, `X-User-Email`)
   - Forwards to FastAPI service
4. **FastAPI Service**: Receives at `http://localhost:8000/api/llm/chat`
5. **Response**: Flows back through the same chain

## YARP Configuration

The YARP configuration in `backend/learntree.api/appsettings.json`:

```json
{
  "ReverseProxy": {
    "Routes": {
      "llm-route": {
        "ClusterId": "llm-cluster",
        "Match": {
          "Path": "/api/llm/{**catch-all}"
        }
      }
    },
    "Clusters": {
      "llm-cluster": {
        "Destinations": {
          "llm-service": {
            "Address": "http://localhost:8000"
          }
        }
      }
    }
  }
}
```

## Request Interceptor

The `LlmRequestTransformer` class in `backend/learntree.api/Proxy/LlmRequestTransformer.cs` provides:

### Request Interception
- Logs all incoming LLM requests with method, path, and user ID
- Adds custom headers:
  - `X-User-Id`: Current authenticated user's ID from JWT claims
  - `X-User-Email`: Current authenticated user's email
- Optionally logs request body for debugging (small payloads only)

### Response Interception
- Logs response status codes for monitoring
- Can be extended to modify responses if needed

## Setting Up the Services

### 1. FastAPI Service Setup

```bash
cd llm_service

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# Create database
createdb learntree_llm

# Run service
python main.py
```

The service will start on `http://localhost:8000`.

### 2. ASP.NET Core Backend

The backend is already configured with YARP. Just run:

```bash
cd backend/learntree.api
dotnet run
```

The backend will start on `http://localhost:5000`.

### 3. Frontend

```bash
cd frontend
npm run dev
```

The frontend will start on `https://localhost:3000`.

## Testing the Integration

### 1. Health Check
```bash
# Direct to FastAPI
curl http://localhost:8000/api/health

# Through ASP.NET Core proxy
curl http://localhost:5000/api/llm/health
```

### 2. Chat Endpoint (requires authentication)
```javascript
// From frontend
const response = await fetch('http://localhost:5000/api/llm/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  credentials: 'include', // Important for cookies
  body: JSON.stringify({
    message: 'Hello, how are you?',
    user_id: 'user-id-from-auth',
    title: 'Test Conversation'
  })
});
```

### 3. Verify Interceptor
Check the ASP.NET Core logs for interceptor messages:
```
info: Intercepting LLM request: POST /api/llm/chat from user user-123
info: LLM response: 200 for /api/llm/chat
```

## Available Endpoints

All LLM endpoints are accessible through the ASP.NET Core backend at `/api/llm/*`:

### Health Endpoints
- `GET /api/llm/health` - Basic health check
- `GET /api/llm/health/db` - Database health check

### LLM Operations
- `POST /api/llm/chat` - Send a chat message
  - Request: `{ message, user_id, conversation_id?, title? }`
  - Response: `{ conversation_id, message, assistant_message }`

- `GET /api/llm/conversations?user_id={id}` - List user's conversations
  - Response: Array of conversations

- `GET /api/llm/conversations/{id}` - Get conversation with messages
  - Response: Conversation with all messages

- `DELETE /api/llm/conversations/{id}` - Delete a conversation
  - Response: `{ status: "deleted", conversation_id }`

## Security Considerations

1. **Authentication**: The interceptor passes user identity to the FastAPI service via headers
2. **CORS**: Configured for `https://localhost:3000` with credentials
3. **User Isolation**: User ID is extracted from JWT claims, preventing user impersonation
4. **Network**: FastAPI service should not be publicly exposed; only accessible through the proxy

## Extending the Interceptor

To add custom logic to the interceptor, edit `backend/learntree.api/Proxy/LlmRequestTransformer.cs`:

### Example: Rate Limiting
```csharp
// In Apply method, add custom logic
context.AddRequestTransform(async transformContext =>
{
    var userId = transformContext.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);

    // Check rate limit for user
    if (await _rateLimiter.IsRateLimitExceeded(userId))
    {
        transformContext.HttpContext.Response.StatusCode = 429;
        transformContext.HttpContext.Response.WriteAsync("Rate limit exceeded");
        return;
    }

    // Continue with normal flow...
});
```

### Example: Request Validation
```csharp
context.AddRequestTransform(async transformContext =>
{
    // Read and validate request body
    transformContext.HttpContext.Request.EnableBuffering();
    var body = await JsonSerializer.DeserializeAsync<ChatRequest>(
        transformContext.HttpContext.Request.Body
    );

    if (body?.Message?.Length > 5000)
    {
        transformContext.HttpContext.Response.StatusCode = 400;
        await transformContext.HttpContext.Response.WriteAsync("Message too long");
        return;
    }

    transformContext.HttpContext.Request.Body.Position = 0;
});
```

## Troubleshooting

### FastAPI service not reachable
- Ensure FastAPI is running on port 8000
- Check YARP configuration in `appsettings.json`
- Verify no firewall blocking port 8000

### Headers not received in FastAPI
- Check that user is authenticated in ASP.NET Core
- Verify JWT claims contain NameIdentifier and Email
- Check FastAPI logs for received headers

### CORS errors
- Ensure frontend uses correct origin (`https://localhost:3000`)
- Check that ASP.NET Core CORS policy includes the origin
- Verify credentials: 'include' is set in fetch requests

## Production Considerations

1. **Service Discovery**: Use environment variables for FastAPI service URL
2. **Load Balancing**: YARP supports multiple destinations for load balancing
3. **Health Checks**: Enable YARP health checks for automatic failover
4. **Logging**: Integrate with centralized logging (Seq, ELK, etc.)
5. **Metrics**: Add prometheus metrics to both services
6. **SSL/TLS**: Use HTTPS for FastAPI service in production
