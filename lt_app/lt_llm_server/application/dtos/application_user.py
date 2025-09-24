from typing import Optional
from pydantic import BaseModel, EmailStr

class ApplicationUserDTO(BaseModel):
    id: str
    sub: str
    email: EmailStr
    name: str
    picture: Optional[str] = None
    email_verified: bool = True
    created_at: Optional[int] = None
    updated_at: Optional[int] = None