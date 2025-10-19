# Model Generation Guide

This guide explains how to keep Python SQLAlchemy models synchronized with your EF Core database schema.

## Overview

The FastAPI LLM service **does not** create or manage database tables. All schema changes are managed through EF Core migrations in the ASP.NET Core backend. This ensures:

- Single source of truth for database schema (EF Core)
- Consistent schema between both services
- Proper migration history and rollback capabilities
- No conflicts or race conditions during table creation

## Workflow

### 1. Create/Modify Database Entities (EF Core Side)

When you need to add or modify database tables:

```bash
cd backend
```

**Option A: Add a new entity**
```csharp
// In learntree.domain/ or learntree.infrastructure/
public class ConversationHistory
{
    public int Id { get; set; }
    public string UserId { get; set; }
    public string Title { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation properties
    public ApplicationUser User { get; set; }
}
```

**Option B: Modify existing entity**
```csharp
// Add new property to existing class
public class ApplicationUser : IdentityUser
{
    // ... existing properties ...

    public string? PreferredLanguage { get; set; }  // New property
}
```

### 2. Update DbContext

Add your entity to the `ApplicationDbContext`:

```csharp
// In learntree.infrastructure/ApplicationDbContext.cs
public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    // ... existing DbSets ...

    public DbSet<ConversationHistory> ConversationHistories { get; set; }  // New DbSet
}
```

Configure entity relationships if needed:

```csharp
protected override void OnModelCreating(ModelBuilder builder)
{
    base.OnModelCreating(builder);

    builder.Entity<ConversationHistory>()
        .HasOne(c => c.User)
        .WithMany()
        .HasForeignKey(c => c.UserId);
}
```

### 3. Create and Apply EF Core Migration

```bash
# Create migration
dotnet ef migrations add AddConversationHistory \
    --project learntree.infrastructure \
    --startup-project learntree.api

# Review the generated migration in learntree.infrastructure/Migrations/

# Apply migration to database
dotnet ef database update \
    --project learntree.infrastructure \
    --startup-project learntree.api
```

### 4. Generate Python Models

Now that the database schema is updated, generate Python models:

```bash
cd ../llm_service

# Ensure virtual environment is activated
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Generate models
python generate_models.py
```

This will create/update `app/models/generated.py` with SQLAlchemy models matching your database schema.

### 5. Use Generated Models in FastAPI

Import and use the generated models in your routes:

```python
# In app/routes/llm.py
from sqlalchemy import select
from app.models.generated import AspNetUsers, ConversationHistory

@router.get("/conversations")
async def list_conversations(
    db: AsyncSession = Depends(get_db),
    x_user_id: str = Header(None)
):
    # Query using generated models
    result = await db.execute(
        select(ConversationHistory)
        .where(ConversationHistory.UserId == x_user_id)
        .order_by(ConversationHistory.CreatedAt.desc())
    )
    conversations = result.scalars().all()

    return [
        {
            "id": conv.Id,
            "title": conv.Title,
            "created_at": conv.CreatedAt
        }
        for conv in conversations
    ]
```

## Understanding Generated Models

### SQLAlchemy Model Structure

Generated models follow SQLAlchemy 2.0 declarative style:

```python
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship, Mapped, mapped_column
from app.core.database import Base

class AspNetUsers(Base):
    __tablename__ = 'AspNetUsers'

    Id: Mapped[str] = mapped_column(String(450), primary_key=True)
    UserName: Mapped[str] = mapped_column(String(256))
    Email: Mapped[str] = mapped_column(String(256))
    # ... other columns

    # Relationships are automatically detected
    ConversationHistories: Mapped[list["ConversationHistory"]] = relationship(back_populates="User")
```

### Naming Conventions

EF Core uses PascalCase (e.g., `AspNetUsers`, `UserName`), which is preserved in the generated Python models. When querying:

```python
# Table name uses exact database name
select(AspNetUsers)

# Column names use PascalCase
.where(AspNetUsers.UserName == "john")

# NOT snake_case:
# .where(AspNetUsers.user_name == "john")  ❌ WRONG
```

### Handling Relationships

Foreign key relationships are automatically generated:

```python
# One-to-many relationship
user = await db.get(AspNetUsers, user_id)
conversations = user.ConversationHistories  # Access related records

# Eager loading
result = await db.execute(
    select(AspNetUsers)
    .options(selectinload(AspNetUsers.ConversationHistories))
    .where(AspNetUsers.Id == user_id)
)
```

## When to Regenerate Models

Regenerate Python models whenever you:

- ✅ Add a new table via EF Core migration
- ✅ Add/remove columns from existing tables
- ✅ Modify column types or constraints
- ✅ Add/remove foreign key relationships
- ✅ Change table or column names

You do NOT need to regenerate for:

- ❌ Data changes (INSERT/UPDATE/DELETE)
- ❌ Index changes (unless they affect constraints)
- ❌ Stored procedures or views (not captured by sqlacodegen)

## Troubleshooting

### "Module 'app.models.generated' has no attribute 'TableName'"

**Cause**: The table doesn't exist in the database yet, or models haven't been regenerated.

**Solution**:
1. Verify table exists: `psql -d learntree -c "\dt"`
2. Regenerate models: `python generate_models.py`
3. Check the generated file: `cat app/models/generated.py`

### "Cannot generate models: connection refused"

**Cause**: PostgreSQL is not running or connection details are wrong.

**Solution**:
1. Check PostgreSQL: `pg_isready`
2. Verify `.env` has correct credentials
3. Test connection: `psql -h localhost -U postgres -d learntree`

### Generated models have wrong column types

**Cause**: sqlacodegen may interpret some PostgreSQL types differently.

**Solution**:
You can manually adjust generated models if needed, but **document your changes** since they'll be overwritten on next generation. Consider:
1. Using type hints in EF Core entities
2. Creating a custom base class that extends generated models
3. Using SQLAlchemy type decorators

### Relationships not generated correctly

**Cause**: Foreign keys may not be properly configured in EF Core.

**Solution**:
1. Verify foreign key exists in database: `\d+ table_name` in psql
2. Check EF Core `OnModelCreating` has proper relationship configuration
3. Regenerate models after fixing foreign keys

## Advanced: Custom Model Modifications

If you need to extend generated models without modifying the generated file:

```python
# In app/models/custom.py
from app.models.generated import AspNetUsers as GeneratedUser
from sqlalchemy.orm import Mapped

class AspNetUsers(GeneratedUser):
    """Extended user model with custom methods"""

    def get_full_name(self) -> str:
        return f"{self.FirstName} {self.LastName}"

    async def get_conversation_count(self, db) -> int:
        result = await db.execute(
            select(func.count(ConversationHistory.Id))
            .where(ConversationHistory.UserId == self.Id)
        )
        return result.scalar()
```

Then import from `custom.py` instead of `generated.py` in your routes.

## Best Practices

1. **Always use EF Core for schema changes** - Never create tables manually in PostgreSQL
2. **Regenerate models immediately** after applying migrations
3. **Don't edit generated.py manually** - It will be overwritten
4. **Version control generated.py** - Include it in git for team consistency
5. **Test after regeneration** - Run FastAPI and verify models work correctly
6. **Document custom modifications** - If you extend generated models

## Example: Complete Workflow

Let's add a "LLM conversation" feature:

```bash
# 1. Backend - Create entity
# Edit backend/learntree.domain/LlmConversation.cs

# 2. Backend - Add to DbContext
# Edit backend/learntree.infrastructure/ApplicationDbContext.cs

# 3. Backend - Create migration
cd backend
dotnet ef migrations add AddLlmConversation \
    --project learntree.infrastructure \
    --startup-project learntree.api

# 4. Backend - Apply migration
dotnet ef database update \
    --project learntree.infrastructure \
    --startup-project learntree.api

# 5. Python - Generate models
cd ../llm_service
python generate_models.py

# 6. Python - Use in routes
# Edit app/routes/llm.py to import and use LlmConversation

# 7. Python - Test
python main.py
# Visit http://localhost:8000/docs and test endpoints
```

## Automated Model Generation (CI/CD)

For production deployments, automate model generation:

```bash
#!/bin/bash
# deploy-llm-service.sh

# Apply EF Core migrations
cd backend
dotnet ef database update --project learntree.infrastructure --startup-project learntree.api

# Generate Python models
cd ../llm_service
source venv/bin/activate
python generate_models.py

# Start service
python main.py
```

This ensures models are always synchronized with the database schema in production.
