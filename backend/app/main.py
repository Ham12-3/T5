import logging
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from . import cache
from .model import generate
from .schemas import (
    HealthResponse,
    QARequest,
    QAResponse,
    RewriteRequest,
    RewriteResponse,
    SummariseRequest,
    SummariseResponse,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

app = FastAPI(title="T5 Study Buddy API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def log_request_timing(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    elapsed = time.perf_counter() - start
    logger.info("%s %s completed in %.3fs", request.method, request.url.path, elapsed)
    return response


@app.exception_handler(ValidationError)
async def validation_error_handler(request: Request, exc: ValidationError):
    return JSONResponse(status_code=422, content={"detail": str(exc)})


# ── Health ───────────────────────────────────────────────────────────

@app.get("/health", response_model=HealthResponse)
def health():
    return HealthResponse()


# ── Summarise ────────────────────────────────────────────────────────

_SUMMARISE_PROMPTS = {
    "short": "Summarize the following text in one sentence:\n\n{text}",
    "medium": "Summarize the following text in a short paragraph:\n\n{text}",
    "bullets": "Summarize the following text as bullet points:\n\n{text}",
}


@app.post("/api/summarise", response_model=SummariseResponse)
def summarise(body: SummariseRequest):
    cache_key = {"endpoint": "summarise", "text": body.text, "mode": body.mode}
    cached = cache.get(cache_key)
    if cached is not None:
        logger.info("Cache hit for /api/summarise")
        return SummariseResponse(summary=cached)

    prompt = _SUMMARISE_PROMPTS[body.mode].format(text=body.text)
    result = generate(prompt)
    cache.put(cache_key, result)
    return SummariseResponse(summary=result)


# ── Q&A ──────────────────────────────────────────────────────────────

@app.post("/api/qa", response_model=QAResponse)
def qa(body: QARequest):
    cache_key = {"endpoint": "qa", "context": body.context, "question": body.question}
    cached = cache.get(cache_key)
    if cached is not None:
        logger.info("Cache hit for /api/qa")
        return QAResponse(answer=cached)

    prompt = f"Answer the question based on the context.\n\nContext: {body.context}\n\nQuestion: {body.question}"
    result = generate(prompt)
    cache.put(cache_key, result)
    return QAResponse(answer=result)


# ── Rewrite ──────────────────────────────────────────────────────────

_REWRITE_PROMPTS = {
    "simple": "Rewrite the following text in simpler language:\n\n{text}",
    "formal": "Rewrite the following text in a formal tone:\n\n{text}",
    "shorter": "Rewrite the following text to be shorter and more concise:\n\n{text}",
}


@app.post("/api/rewrite", response_model=RewriteResponse)
def rewrite(body: RewriteRequest):
    cache_key = {"endpoint": "rewrite", "text": body.text, "style": body.style}
    cached = cache.get(cache_key)
    if cached is not None:
        logger.info("Cache hit for /api/rewrite")
        return RewriteResponse(rewritten=cached)

    prompt = _REWRITE_PROMPTS[body.style].format(text=body.text)
    result = generate(prompt)
    cache.put(cache_key, result)
    return RewriteResponse(rewritten=result)
