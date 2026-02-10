from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app import cache


@pytest.fixture(autouse=True)
def clear_cache():
    cache.clear()
    yield
    cache.clear()


@pytest.fixture()
def mock_generate():
    with patch("app.main.generate", return_value="mocked output") as m:
        yield m


@pytest.fixture()
def client(mock_generate):
    return TestClient(app)
