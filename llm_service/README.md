# LearnTree LLM Service

FastAPI-based service for LLM operations in LearnTree AI.

## Important: Database Management

⚠️ **This service does NOT create or manage database tables!** ⚠️

All database schema is managed by EF Core migrations in the ASP.NET Core backend (`/backend`). This FastAPI service only reads and writes to the existing database.

### Database Workflow

1. **Create/modify entities** in the backend (`learntree.domain` or `learntree.infrastructure`)
2. **Run EF Core migration** in the backend:
   ```bash
   cd backend
   dotnet ef migrations add YourMigrationName --project learntree.infrastructure --startup-project learntree.api
   dotnet ef database update --project learntree.infrastructure --startup-project learntree.api
   ```
3. **Generate Python models** in this service:
   ```bash
   cd llm_service
   python generate_models.py
   ```

This ensures both services stay in sync with the same database schema.

## Setup

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your PostgreSQL credentials
# IMPORTANT: Use the SAME database as your ASP.NET Core backend (default: learntree)
```

4. Generate SQLAlchemy models from the database:
```bash
python generate_models.py
```

This will create `app/models/generated.py` with Python models matching your EF Core entities.

5. Run the service:
```bash
python main.py
```

Or with uvicorn directly:
```bash
uvicorn main:app --reload --port 8000
```

## API Documentation

Once running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Project Structure

```
llm_service/
├── main.py                 # Application entry point
├── generate_models.py      # Script to generate SQLAlchemy models from database
├── app/
│   ├── core/              # Core functionality
│   │   ├── config.py      # Configuration management
│   │   └── database.py    # Database setup
│   ├── models/            # SQLAlchemy models
│   │   ├── __init__.py
│   │   └── generated.py   # Auto-generated from EF Core database
│   ├── schemas/           # Pydantic schemas (DTOs)
│   │   └── conversation.py
│   └── routes/            # API routes
│       ├── health.py
│       └── llm.py
├── requirements.txt
├── .env.example
└── README.md
```

## Available Endpoints

### Health Check
- `GET /api/health` - Basic health check
- `GET /api/health/db` - Database connection check

### LLM Operations (Examples)
- `POST /api/llm/chat` - Send a chat message and get LLM response
  - Request: `{ message, user_id, conversation_id?, temperature?, max_tokens? }`
  - Response: `{ message, response, user_id, user_email }`

- `GET /api/llm/user-info` - Get current user info from AspNetUsers table
  - Uses `X-User-Id` header added by YARP interceptor
  - Response: `{ user_id, username, email, header_email }`

## Integration with ASP.NET Core

This service is designed to be accessed through the ASP.NET Core backend via YARP reverse proxy.
Requests from the frontend should go through: `https://localhost:3000` → `http://localhost:5000/api/llm/*` → `http://localhost:8000/api/llm/*`
