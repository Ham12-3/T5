import hashlib
import json
import time
from typing import Any

from .config import CACHE_TTL_SECONDS

_cache: dict[str, tuple[float, Any]] = {}


def _make_key(data: dict) -> str:
    raw = json.dumps(data, sort_keys=True)
    return hashlib.sha256(raw.encode()).hexdigest()


def get(data: dict) -> Any | None:
    key = _make_key(data)
    entry = _cache.get(key)
    if entry is None:
        return None
    ts, value = entry
    if time.time() - ts > CACHE_TTL_SECONDS:
        _cache.pop(key, None)
        return None
    return value


def put(data: dict, value: Any) -> None:
    key = _make_key(data)
    _cache[key] = (time.time(), value)


def clear() -> None:
    _cache.clear()
