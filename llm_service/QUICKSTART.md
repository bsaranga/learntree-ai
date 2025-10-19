# LLM Service Quick Start Guide

This guide will help you get the LLM service up and running quickly.

## Prerequisites

- Python 3.10 or higher
- PostgreSQL 14 or higher
- .NET 9.0 SDK
- Node.js 18 or higher

## Step 1: Verify Database Exists

⚠️ **Important**: The LLM service uses the SAME database as your ASP.NET Core backend!

Ensure the `learntree` database exists (it should already exist if you've run the backend):

```bash
# Check if database exists
psql -l | grep learntree

# If it doesn't exist, the backend will create it on first run
cd backend/learntree.api
dotnet run --with-migrate
```

## Step 2: Configure FastAPI Service

```bash
cd llm_service

# Create and activate virtual environment
python -m venv venv

# On macOS/Linux:
source venv/bin/activate

# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
```

Edit `.env` with your database credentials (SAME as backend):

```env
DEBUG=True
HOST=0.0.0.0
PORT=8000

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=your_postgres_user
POSTGRES_PASSWORD=your_postgres_password
POSTGRES_DB=learntree  # Same database as ASP.NET Core backend!
```

## Step 3: Generate Python Models

Generate SQLAlchemy models from the existing database schema:

```bash
python generate_models.py
```

This creates `app/models/generated.py` with Python models matching your EF Core entities (AspNetUsers, AspNetRoles, RefreshTokens, etc.).

## Step 4: Start FastAPI Service

```bash
# Make sure you're in llm_service directory with venv activated
python main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

Test it works:
```bash
curl http://localhost:8000/api/health
# Should return: {"status":"healthy","service":"LearnTree LLM Service","version":"1.0.0"}
```

## Step 5: Verify ASP.NET Core Backend

The backend is already configured with YARP. Make sure your `appsettings.Development.json` exists with proper configuration.

```bash
cd backend/learntree.api
dotnet run
```

Test the proxy:
```bash
curl http://localhost:5000/api/llm/health
# Should return the same response as above, but proxied through ASP.NET Core
```

## Step 6: Test the Integration

### 1. Check Health Endpoints

```bash
# Direct to FastAPI
curl http://localhost:8000/api/health

# Through ASP.NET Core proxy
curl http://localhost:5000/api/llm/health

# Database health check
curl http://localhost:5000/api/llm/health/db
```

### 2. Test Chat Endpoint (with authentication)

First, log in through your frontend or get an access token, then:

```bash
curl -X POST http://localhost:5000/api/llm/chat \
  -H "Content-Type: application/json" \
  -H "Cookie: access_token=YOUR_JWT_TOKEN" \
  -d '{
    "message": "Hello, how are you?",
    "user_id": "your-user-id",
    "title": "Test Conversation"
  }'
```

### 3. List Conversations

```bash
curl "http://localhost:5000/api/llm/conversations?user_id=your-user-id" \
  -H "Cookie: access_token=YOUR_JWT_TOKEN"
```

## Step 7: Start Frontend

```bash
cd frontend
npm run dev
```

Visit `https://localhost:3000` and test the full integration.

## Verify YARP Interceptor

When you make requests to `/api/llm/*`, check the ASP.NET Core console logs. You should see:

```
info: Intercepting LLM request: POST /api/llm/chat from user <user-id>
info: LLM response: 200 for /api/llm/chat
```

This confirms the interceptor is working and adding user context to requests.

## Common Issues

### FastAPI Service Won't Start

**Problem**: `ModuleNotFoundError: No module named 'fastapi'`

**Solution**: Make sure you activated the virtual environment and installed requirements:
```bash
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
```

### Database Connection Error

**Problem**: `sqlalchemy.exc.OperationalError: could not connect to server`

**Solution**:
1. Verify PostgreSQL is running: `pg_isready`
2. Check credentials in `.env` (must match backend credentials)
3. Ensure database exists: `psql -l | grep learntree`

### Models Not Found

**Problem**: `ModuleNotFoundError: No module named 'app.models.generated'` or `AttributeError: module has no attribute 'AspNetUsers'`

**Solution**:
1. Generate models: `python generate_models.py`
2. Verify file was created: `ls app/models/generated.py`
3. Check file is not empty: `cat app/models/generated.py`

### YARP Not Proxying Requests

**Problem**: 404 errors when accessing `/api/llm/*`

**Solution**:
1. Verify YARP configuration in `appsettings.json`
2. Check that `MapReverseProxy()` is called in `Program.cs`
3. Ensure FastAPI service is running on port 8000

### CORS Errors

**Problem**: Frontend can't call backend endpoints

**Solution**:
1. Ensure frontend runs on `https://localhost:3000`
2. Verify CORS configuration in ASP.NET Core `Program.cs`
3. Use `credentials: 'include'` in frontend fetch calls

## Development Workflow

### Running All Services

Terminal 1 - FastAPI:
```bash
cd llm_service
source venv/bin/activate
python main.py
```

Terminal 2 - ASP.NET Core:
```bash
cd backend/learntree.api
dotnet run
```

Terminal 3 - Frontend:
```bash
cd frontend
npm run dev
```

### Hot Reload

- **FastAPI**: Automatically reloads when you change Python files (if `DEBUG=True`)
- **ASP.NET Core**: Use `dotnet watch run` instead of `dotnet run`
- **Frontend**: Vite hot-reloads automatically

## API Documentation

Once FastAPI is running, visit:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

These provide interactive API documentation.

## Next Steps

1. **Create LLM-specific tables**: If you need tables for conversations/messages, create them via EF Core migrations in the backend, then regenerate models. See `MODEL_GENERATION.md` for details.

2. **Add LLM Integration**: Replace placeholder responses in `app/routes/llm.py` with actual LLM API calls (OpenAI, Anthropic, etc.)

3. **Frontend Integration**: Follow `FRONTEND_EXAMPLE.md` to create chat UI components

4. **Production Setup**:
   - Use production database credentials
   - Set `DEBUG=False`
   - Configure proper logging
   - Add rate limiting
   - Enable HTTPS for FastAPI

5. **Monitoring**: Add logging, metrics, and health checks

## Important Reminders

- ⚠️ **Never create tables in FastAPI** - Always use EF Core migrations
- ⚠️ **Regenerate models after schema changes** - Run `python generate_models.py`
- ⚠️ **Use the same database** - Both services share the `learntree` database
- ⚠️ **Don't edit generated.py** - It will be overwritten on regeneration

## Troubleshooting Resources

- FastAPI Logs: Check terminal where `python main.py` is running
- ASP.NET Core Logs: Check terminal where `dotnet run` is running
- Frontend Logs: Check browser console (F12)
- Database Logs: Check PostgreSQL logs

For more detailed information, see:
- `INTEGRATION.md` - Detailed architecture and configuration
- `FRONTEND_EXAMPLE.md` - Frontend integration examples
- `README.md` - Project structure and development commands
