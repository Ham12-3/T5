import os

MODEL_NAME = os.getenv("T5_MODEL", "google/flan-t5-base")
MAX_INPUT_LENGTH = int(os.getenv("MAX_INPUT_LENGTH", "5000"))
CACHE_TTL_SECONDS = int(os.getenv("CACHE_TTL_SECONDS", "600"))
MAX_OUTPUT_TOKENS = int(os.getenv("MAX_OUTPUT_TOKENS", "512"))
