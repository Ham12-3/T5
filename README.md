# T5 Study Buddy

A web app that uses a Flan-T5 model to **summarise text**, **answer questions**, and **rewrite text** in different styles.

## Architecture

```
frontend/   → Next.js 14 + TypeScript (port 3000)
backend/    → FastAPI + Hugging Face Transformers (port 8000)
```

The backend loads a T5 model on startup and exposes three main endpoints. The frontend is a single-page app with tabs for each feature.

## Quick Start (without Docker)

### Backend

```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload
```

The first request will download the model (~990 MB for flan-t5-base). Subsequent starts use the cached model.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quick Start (Docker)

```bash
docker-compose up --build
```

This builds both services. The backend image pre-downloads the model during build so startup is fast.

## Running Tests

```bash
cd backend
pip install -r requirements.txt
pytest -v
```

Tests mock the T5 model so they run instantly without downloading anything.

## API Reference

### `GET /health`

```bash
curl http://localhost:8000/health
```
```json
{"ok": true}
```

### `POST /api/summarise`

Modes: `short`, `medium`, `bullets`

```bash
curl -X POST http://localhost:8000/api/summarise \
  -H "Content-Type: application/json" \
  -d '{"text": "Photosynthesis is the process by which green plants convert sunlight into chemical energy. Plants absorb carbon dioxide from the air and water from the soil, using sunlight to transform these into glucose and oxygen.", "mode": "short"}'
```
```json
{"summary": "Photosynthesis is the process by which green plants convert sunlight into chemical energy."}
```

### `POST /api/qa`

```bash
curl -X POST http://localhost:8000/api/qa \
  -H "Content-Type: application/json" \
  -d '{"context": "The mitochondria is the powerhouse of the cell. It produces ATP through oxidative phosphorylation.", "question": "What does the mitochondria produce?"}'
```
```json
{"answer": "ATP"}
```

### `POST /api/rewrite`

Styles: `simple`, `formal`, `shorter`

```bash
curl -X POST http://localhost:8000/api/rewrite \
  -H "Content-Type: application/json" \
  -d '{"text": "The implementation of the aforementioned protocol necessitates a comprehensive understanding of the underlying mechanisms.", "style": "simple"}'
```
```json
{"rewritten": "You need to understand how the system works to use this protocol."}
```

## Configuration

All settings are controlled via environment variables:

| Variable | Default | Description |
|---|---|---|
| `T5_MODEL` | `google/flan-t5-base` | HF model name. Use `google/flan-t5-small` for faster inference on low-resource machines. |
| `MAX_INPUT_LENGTH` | `5000` | Maximum characters accepted per request. |
| `CACHE_TTL_SECONDS` | `600` | How long cached responses are kept (seconds). |
| `MAX_OUTPUT_TOKENS` | `512` | Maximum tokens the model will generate. |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8000` | Backend URL for the frontend. |

### Switching to a smaller model

For faster responses (at the cost of quality):

```bash
T5_MODEL=google/flan-t5-small uvicorn app.main:app
```

## Model Notes

- **Default model**: `google/flan-t5-base` (~990 MB). Good balance of quality and speed on CPU.
- **Faster alternative**: `google/flan-t5-small` (~308 MB). Noticeably faster but lower quality outputs.
- Both models run on **CPU only** — no GPU required.
- First inference is slower due to model warmup. Subsequent requests are faster.
- Responses are cached in memory (keyed by request hash) for 10 minutes to avoid redundant computation.
- Input is truncated to 512 tokens by the tokenizer, so very long texts will only use the first ~512 tokens for generation.

## Input Limits

- Text fields: max 5,000 characters (configurable via `MAX_INPUT_LENGTH`)
- Question field (Q&A): max 500 characters
- Requests exceeding these limits receive a 422 response with a descriptive error message

## Project Structure

```
T5/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── cache.py        # In-memory TTL cache
│   │   ├── config.py       # Environment-based configuration
│   │   ├── main.py         # FastAPI app and endpoints
│   │   ├── model.py        # T5 model loading and generation
│   │   └── schemas.py      # Pydantic request/response models
│   ├── tests/
│   │   ├── conftest.py     # Test fixtures with mocked model
│   │   ├── test_health.py
│   │   ├── test_qa.py
│   │   ├── test_rewrite.py
│   │   └── test_summarise.py
│   ├── Dockerfile
│   ├── pytest.ini
│   └── requirements.txt
├── frontend/
│   ├── src/app/
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Main page with all three tabs
│   ├── Dockerfile
│   ├── next.config.js
│   ├── package.json
│   └── tsconfig.json
├── docker-compose.yml
└── README.md
```
