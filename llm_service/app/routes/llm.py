"""
LLM routes for chat and conversation management

NOTE: This is an example implementation. You'll need to:
1. Run `python generate_models.py` to generate models from your EF Core database
2. Import the generated models (e.g., AspNetUsers)
3. Create your own LLM-specific tables via EF Core migrations if needed
"""
from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text
from typing import List, Optional

from app.core.database import get_db
# from app.models.generated import AspNetUsers  # Uncomment after running generate_models.py
from app.schemas.conversation import ChatRequest, ChatResponse

router = APIRouter()


@router.post("/chat")
async def chat(
    request: ChatRequest,
    db: AsyncSession = Depends(get_db),
    x_user_id: Optional[str] = Header(None),  # Added by YARP interceptor
    x_user_email: Optional[str] = Header(None)  # Added by YARP interceptor
):
    """
    Send a chat message and get a response.

    This endpoint demonstrates how to:
    1. Access user info from YARP interceptor headers
    2. Query existing EF Core tables
    3. Call LLM APIs

    NOTE: You'll need to create LLM-specific tables (Conversation, Message)
    via EF Core migrations in the backend.
    """
    try:
        # The user_id is passed by the YARP interceptor from JWT claims
        user_id = x_user_id or request.user_id

        # Example: Verify user exists in AspNetUsers table
        # Uncomment after running generate_models.py:
        # result = await db.execute(
        #     select(AspNetUsers).where(AspNetUsers.Id == user_id)
        # )
        # user = result.scalar_one_or_none()
        # if not user:
        #     raise HTTPException(status_code=404, detail="User not found")

        # TODO: Call actual LLM API (OpenAI, Anthropic, etc.)
        assistant_response = f"Echo: {request.message} (from user: {user_id})"

        return {
            "message": request.message,
            "response": assistant_response,
            "user_id": user_id,
            "user_email": x_user_email
        }

    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/user-info")
async def get_user_info(
    db: AsyncSession = Depends(get_db),
    x_user_id: Optional[str] = Header(None),
    x_user_email: Optional[str] = Header(None)
):
    """
    Example endpoint showing how to access user information from YARP headers
    and query the AspNetUsers table.
    """
    if not x_user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    # Example query using raw SQL (works without generated models)
    result = await db.execute(
        text("SELECT \"Id\", \"UserName\", \"Email\" FROM \"AspNetUsers\" WHERE \"Id\" = :user_id"),
        {"user_id": x_user_id}
    )
    user_row = result.fetchone()

    if not user_row:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "user_id": user_row[0],
        "username": user_row[1],
        "email": user_row[2],
        "header_email": x_user_email  # From YARP interceptor
    }
