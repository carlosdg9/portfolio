from pydantic import BaseModel, ConfigDict, Field


class CvAccessStatusOut(BaseModel):
    linkedin_enabled: bool


class LinkedInAuthorizeOut(BaseModel):
    authorization_url: str


class LinkedInExchangeIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    code: str = Field(min_length=4, max_length=2048)
    state: str = Field(min_length=16, max_length=2048)


class CvUnlockedOut(BaseModel):
    viewer_name: str
    direct_email: str | None = None
    direct_phone: str | None = None
    pdf_download_url: str | None = None
