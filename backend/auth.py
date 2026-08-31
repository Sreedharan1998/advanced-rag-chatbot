import os
from fastapi import HTTPException, Header

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")
ADMIN_TOKEN = "static-demo-token-change-me"


def verify_login(username: str, password: str):
    if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
        return ADMIN_TOKEN
    raise HTTPException(status_code=401, detail="Invalid credentials")


def verify_token(authorization: str = Header(None)):
    if authorization != f"Bearer {ADMIN_TOKEN}":
        raise HTTPException(status_code=401, detail="Unauthorized")
    return True