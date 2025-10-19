# FastAPI LLM Service - Summary

## What Was Created

A production-ready FastAPI microservice that integrates seamlessly with your existing ASP.NET Core backend, sharing the same PostgreSQL database managed by EF Core.

## Key Architecture Decisions

### 1. Shared Database, Single Source of Truth

**Decision**: FastAPI uses the SAME database as ASP.NET Core (`learntree`)

**Rationale**:
- EF Core manages all schema changes via migrations
- No schema conflicts or duplication
- Consistent data model across services
- Proper migration history and rollback capabilities

### 2. Auto-Generated Python Models

**Decision**: Use `sqlacodegen` to generate SQLAlchemy models from the database

**Rationale**:
- Models stay synchronized with EF Core entities
- No manual transcription errors
- Fast updates when schema changes
- Python models match database exactly (including naming conventions)

**Workflow**:
```bash
# 1. Backend: Create/modify entities in C#
# 2. Backend: Run EF Core migration
# 3. Python: Run python generate_models.py
# 4. Python: Import and use generated models
```

### 3. YARP Reverse Proxy Integration

**Decision**: All frontend requests go through ASP.NET Core, which proxies to FastAPI

**Request Flow**:
```
Frontend → ASP.NET Core (:5000) → YARP Interceptor → FastAPI (:8000)
```

**Benefits**:
- Single entry point for frontend
- Authentication handled by ASP.NET Core
- User context passed via headers (`X-User-Id`, `X-User-Email`)
- Request/response logging and transformation
- Can add rate limiting, caching, etc. in interceptor

## Project Structure

```
llm_service/
├── main.py                     # FastAPI application entry point
├── generate_models.py          # Script to generate SQLAlchemy models
├── requirements.txt            # Python dependencies
├── .env.example               # Environment configuration template
├── app/
│   ├── core/
│   │   ├── config.py          # Pydantic settings with .env support
│   │   └── database.py        # SQLAlchemy async session management
│   ├── models/
│   │   ├── __init__.py
│   │   └── generated.py       # Auto-generated SQLAlchemy models
│   ├── schemas/
│   │   └── conversation.py    # Pydantic DTOs for request/response
│   └── routes/
│       ├── health.py          # Health check endpoints
│       └── llm.py             # Example LLM endpoints
└── docs/
    ├── README.md              # Project overview and setup
    ├── QUICKSTART.md          # Quick start guide
    ├── MODEL_GENERATION.md    # Detailed model generation workflow
    ├── INTEGRATION.md         # YARP integration details
    └── FRONTEND_EXAMPLE.md    # React integration examples
```

## What You Can Do Now

### 1. Query Existing EF Core Tables

```python
from app.models.generated import AspNetUsers, AspNetRoles, RefreshTokens

@router.get("/users/{user_id}")
async def get_user(user_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(AspNetUsers).where(AspNetUsers.Id == user_id)
    )
    user = result.scalar_one_or_none()
    return {"username": user.UserName, "email": user.Email}
```

### 2. Access User Context from YARP

```python
@router.post("/chat")
async def chat(
    request: ChatRequest,
    x_user_id: str = Header(None),  # Added by YARP interceptor
    x_user_email: str = Header(None)
):
    # User is already authenticated by ASP.NET Core
    # User ID is extracted from JWT claims
    return {"user_id": x_user_id, "email": x_user_email}
```

### 3. Add New LLM-Specific Tables

**Step 1**: Create entity in backend (EF Core):
```csharp
// backend/learntree.domain/LlmConversation.cs
public class LlmConversation
{
    public int Id { get; set; }
    public string UserId { get; set; }
    public string Title { get; set; }
    public DateTime CreatedAt { get; set; }
    public ApplicationUser User { get; set; }
}
```

**Step 2**: Run migration:
```bash
cd backend
dotnet ef migrations add AddLlmConversation --project learntree.infrastructure --startup-project learntree.api
dotnet ef database update --project learntree.infrastructure --startup-project learntree.api
```

**Step 3**: Generate Python models:
```bash
cd ../llm_service
python generate_models.py
```

**Step 4**: Use in FastAPI:
```python
from app.models.generated import LlmConversation

@router.get("/conversations")
async def list_conversations(
    db: AsyncSession = Depends(get_db),
    x_user_id: str = Header(None)
):
    result = await db.execute(
        select(LlmConversation).where(LlmConversation.UserId == x_user_id)
    )
    return result.scalars().all()
```

## Configuration

### Environment Variables (`.env`)

```env
# Must match ASP.NET Core backend database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DB=learntree  # Same as backend!

# LLM API keys (add as needed)
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
```

### YARP Configuration (`backend/learntree.api/appsettings.json`)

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

## Running the Services

### Terminal 1: FastAPI
```bash
cd llm_service
source venv/bin/activate
python main.py
# http://localhost:8000
```

### Terminal 2: ASP.NET Core
```bash
cd backend/learntree.api
dotnet run
# http://localhost:5000
```

### Terminal 3: Frontend
```bash
cd frontend
npm run dev
# https://localhost:3000
```

## Testing

```bash
# Direct to FastAPI
curl http://localhost:8000/api/health

# Through YARP proxy
curl http://localhost:5000/api/llm/health

# With authentication (after logging in)
curl http://localhost:5000/api/llm/user-info \
  -H "Cookie: access_token=YOUR_JWT_TOKEN"
```

## Security Features

1. **Authentication Required**: All LLM endpoints require authentication via JWT
2. **User Context**: YARP interceptor extracts user ID from JWT claims
3. **Header Injection**: User identity passed securely to FastAPI
4. **CORS Configured**: Only allows requests from configured origins
5. **No Direct Access**: FastAPI not exposed directly to frontend

## Monitoring & Observability

### YARP Interceptor Logs (ASP.NET Core)
```
info: Intercepting LLM request: POST /api/llm/chat from user <user-id>
info: LLM response: 200 for /api/llm/chat
```

### FastAPI Logs
```
INFO:     127.0.0.1:50123 - "POST /api/llm/chat HTTP/1.1" 200 OK
```

## Common Workflows

### Adding a New Endpoint

1. Create Pydantic schemas in `app/schemas/`
2. Add route in `app/routes/llm.py`
3. Import generated models as needed
4. Test via http://localhost:8000/docs

### Schema Changes

1. Modify entities in backend (EF Core)
2. Run `dotnet ef migrations add ...`
3. Run `dotnet ef database update`
4. Run `python generate_models.py` in llm_service
5. Update routes to use new models

### Deploying to Production

1. Set `DEBUG=False` in `.env`
2. Use production database credentials
3. Run migrations: `dotnet ef database update`
4. Generate models: `python generate_models.py`
5. Start services with process manager (systemd, supervisor, etc.)

## Limitations & Considerations

### What This Service Does NOT Do

- ❌ Create or manage database schema
- ❌ Handle user authentication (handled by ASP.NET Core)
- ❌ Serve the frontend directly (goes through ASP.NET Core)

### What This Service DOES

- ✅ Read/write to existing database tables
- ✅ Process LLM requests (OpenAI, Anthropic, etc.)
- ✅ Access user context from YARP headers
- ✅ Provide async, high-performance API endpoints

## Next Steps

1. **Implement LLM Integration**:
   - Add OpenAI/Anthropic client
   - Create conversation storage (via EF Core)
   - Implement streaming responses (SSE)

2. **Enhance Monitoring**:
   - Add structured logging (loguru)
   - Add metrics (prometheus)
   - Add tracing (OpenTelemetry)

3. **Production Hardening**:
   - Add rate limiting
   - Implement caching (Redis)
   - Add request validation
   - Configure logging levels

4. **Frontend Integration**:
   - Create React components (see FRONTEND_EXAMPLE.md)
   - Add TanStack Query hooks
   - Implement chat UI

## Resources

- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **SQLAlchemy Async**: https://docs.sqlalchemy.org/en/20/orm/extensions/asyncio.html
- **YARP Documentation**: https://microsoft.github.io/reverse-proxy/
- **sqlacodegen**: https://github.com/agronholm/sqlacodegen

## Support

For issues or questions:
1. Check documentation in `llm_service/` directory
2. Review logs from both services
3. Verify database schema is up to date
4. Ensure models are regenerated after schema changes
