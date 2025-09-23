import os
from jwt import PyJWKClient

client = {
    "jwks_client": None
}

def set_jwks_client():
    issuer = f"https://{os.getenv('AUTH0_DOMAIN')}/"
    jwks_url = f"{issuer}.well-known/jwks.json"
    client["jwks_client"] = PyJWKClient(jwks_url)

def get_jwks_client() -> PyJWKClient:
    if client["jwks_client"] is None:
        set_jwks_client()
    return client["jwks_client"]