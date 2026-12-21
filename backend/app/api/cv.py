import json
import secrets
from datetime import datetime, timedelta, timezone
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request as UrlRequest
from urllib.request import urlopen

import jwt
from fastapi import APIRouter, HTTPException, Request

from app.api.auth import limiter
from app.core.config import settings
from app.core.s3 import get_s3_client
from app.core.security import ALGORITHM
from app.schemas.cv import (
    CvAccessStatusOut,
    CvUnlockedOut,
    LinkedInAuthorizeOut,
    LinkedInExchangeIn,
)

router = APIRouter(prefix="/cv", tags=["cv"])

LINKEDIN_AUTH_URL = "https://www.linkedin.com/oauth/v2/authorization"
LINKEDIN_TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken"
LINKEDIN_USERINFO_URL = "https://api.linkedin.com/v2/userinfo"
STATE_PURPOSE = "linkedin_cv_state"
STATE_TTL_MINUTES = 10
HTTP_TIMEOUT_SECONDS = 10


def _is_linkedin_configured() -> bool:
    return bool(
        settings.linkedin_client_id
        and settings.linkedin_client_secret
        and settings.linkedin_redirect_uri
    )


def _create_oauth_state() -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=STATE_TTL_MINUTES)
    payload = {
        "purpose": STATE_PURPOSE,
        "nonce": secrets.token_urlsafe(16),
        "exp": expire,
    }
    return jwt.encode(payload, settings.secret_key, algorithm=ALGORITHM)


def _verify_oauth_state(state_token: str) -> None:
    try:
        payload = jwt.decode(state_token, settings.secret_key, algorithms=[ALGORITHM])
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=400, detail="Estado OAuth invalido o expirado") from exc

    if payload.get("purpose") != STATE_PURPOSE or not payload.get("nonce"):
        raise HTTPException(status_code=400, detail="Estado OAuth invalido")


def _exchange_code_for_userinfo(code: str) -> dict[str, object]:
    token_body = urlencode(
        {
            "grant_type": "authorization_code",
            "code": code,
            "client_id": settings.linkedin_client_id,
            "client_secret": settings.linkedin_client_secret,
            "redirect_uri": settings.linkedin_redirect_uri,
        }
    ).encode("utf-8")

    token_req = UrlRequest(
        LINKEDIN_TOKEN_URL,
        data=token_body,
        headers={
            "Content-Type": "application/x-www-form-urlencoded",
            "Accept": "application/json",
        },
        method="POST",
    )

    try:
        with urlopen(token_req, timeout=HTTP_TIMEOUT_SECONDS) as resp:  # noqa: S310
            token_data = json.loads(resp.read().decode("utf-8"))
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise HTTPException(
            status_code=502,
            detail="No se pudo validar la autorizacion con LinkedIn",
        ) from exc

    access_token = token_data.get("access_token")
    if not isinstance(access_token, str) or not access_token:
        raise HTTPException(status_code=401, detail="Respuesta OAuth de LinkedIn invalida")

    userinfo_req = UrlRequest(
        LINKEDIN_USERINFO_URL,
        headers={
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/json",
        },
        method="GET",
    )

    try:
        with urlopen(userinfo_req, timeout=HTTP_TIMEOUT_SECONDS) as resp:  # noqa: S310
            userinfo = json.loads(resp.read().decode("utf-8"))
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise HTTPException(
            status_code=502,
            detail="No se pudo obtener el perfil verificado de LinkedIn",
        ) from exc

    if not isinstance(userinfo, dict) or not userinfo.get("sub"):
        raise HTTPException(status_code=401, detail="Perfil de LinkedIn no verificado")

    return userinfo


def _build_presigned_cv_url() -> str | None:
    if not (
        settings.cv_pdf_s3_key
        and settings.aws_s3_bucket
        and settings.aws_region
        and settings.aws_access_key_id
        and settings.aws_secret_access_key
    ):
        return None

    client = get_s3_client()
    return client.generate_presigned_url(
        "get_object",
        Params={
            "Bucket": settings.aws_s3_bucket,
            "Key": settings.cv_pdf_s3_key,
            "ResponseContentDisposition": 'attachment; filename="Carlos-Diaz-CV.pdf"',
        },
        ExpiresIn=300,
    )


@router.get("/status", response_model=CvAccessStatusOut)
def get_cv_access_status() -> CvAccessStatusOut:
    return CvAccessStatusOut(linkedin_enabled=_is_linkedin_configured())


@router.get("/linkedin/authorize", response_model=LinkedInAuthorizeOut)
@limiter.limit("10/minute")
def get_linkedin_authorize_url(request: Request) -> LinkedInAuthorizeOut:
    if not _is_linkedin_configured():
        raise HTTPException(
            status_code=503,
            detail="LinkedIn OAuth aun no esta configurado en el servidor",
        )

    state = _create_oauth_state()
    query = urlencode(
        {
            "response_type": "code",
            "client_id": settings.linkedin_client_id,
            "redirect_uri": settings.linkedin_redirect_uri,
            "state": state,
            "scope": "openid profile email",
        }
    )
    return LinkedInAuthorizeOut(authorization_url=f"{LINKEDIN_AUTH_URL}?{query}")


@router.post("/linkedin/exchange", response_model=CvUnlockedOut)
@limiter.limit("10/minute")
def exchange_linkedin_code(request: Request, body: LinkedInExchangeIn) -> CvUnlockedOut:
    if not _is_linkedin_configured():
        raise HTTPException(
            status_code=503,
            detail="LinkedIn OAuth aun no esta configurado en el servidor",
        )

    _verify_oauth_state(body.state)
    userinfo = _exchange_code_for_userinfo(body.code)

    raw_name = userinfo.get("given_name") or userinfo.get("name") or "LinkedIn Member"
    viewer_name = str(raw_name).strip()[:80] or "LinkedIn Member"

    return CvUnlockedOut(
        viewer_name=viewer_name,
        direct_email=settings.cv_direct_email or None,
        direct_phone=settings.cv_direct_phone or None,
        pdf_download_url=_build_presigned_cv_url(),
    )
