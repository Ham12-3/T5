from typing import Literal

from pydantic import BaseModel, Field

from .config import MAX_INPUT_LENGTH


class SummariseRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=MAX_INPUT_LENGTH)
    mode: Literal["short", "medium", "bullets"] = "short"


class SummariseResponse(BaseModel):
    summary: str


class QARequest(BaseModel):
    context: str = Field(..., min_length=1, max_length=MAX_INPUT_LENGTH)
    question: str = Field(..., min_length=1, max_length=500)


class QAResponse(BaseModel):
    answer: str


class RewriteRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=MAX_INPUT_LENGTH)
    style: Literal["simple", "formal", "shorter"] = "simple"


class RewriteResponse(BaseModel):
    rewritten: str


class HealthResponse(BaseModel):
    ok: bool = True
