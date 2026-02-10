def test_summarise_short(client):
    resp = client.post("/api/summarise", json={"text": "Hello world", "mode": "short"})
    assert resp.status_code == 200
    assert resp.json()["summary"] == "mocked output"


def test_summarise_medium(client):
    resp = client.post("/api/summarise", json={"text": "Hello world", "mode": "medium"})
    assert resp.status_code == 200
    assert "summary" in resp.json()


def test_summarise_bullets(client):
    resp = client.post("/api/summarise", json={"text": "Hello world", "mode": "bullets"})
    assert resp.status_code == 200
    assert "summary" in resp.json()


def test_summarise_default_mode(client):
    resp = client.post("/api/summarise", json={"text": "Hello world"})
    assert resp.status_code == 200


def test_summarise_empty_text(client):
    resp = client.post("/api/summarise", json={"text": "", "mode": "short"})
    assert resp.status_code == 422


def test_summarise_invalid_mode(client):
    resp = client.post("/api/summarise", json={"text": "Hello", "mode": "invalid"})
    assert resp.status_code == 422


def test_summarise_text_too_long(client):
    resp = client.post("/api/summarise", json={"text": "a" * 6000, "mode": "short"})
    assert resp.status_code == 422


def test_summarise_cache_hit(client, mock_generate):
    client.post("/api/summarise", json={"text": "cached text", "mode": "short"})
    client.post("/api/summarise", json={"text": "cached text", "mode": "short"})
    assert mock_generate.call_count == 1
