def test_rewrite_simple(client):
    resp = client.post("/api/rewrite", json={"text": "Hello world", "style": "simple"})
    assert resp.status_code == 200
    assert resp.json()["rewritten"] == "mocked output"


def test_rewrite_formal(client):
    resp = client.post("/api/rewrite", json={"text": "Hello world", "style": "formal"})
    assert resp.status_code == 200


def test_rewrite_shorter(client):
    resp = client.post("/api/rewrite", json={"text": "Hello world", "style": "shorter"})
    assert resp.status_code == 200


def test_rewrite_default_style(client):
    resp = client.post("/api/rewrite", json={"text": "Hello world"})
    assert resp.status_code == 200


def test_rewrite_empty_text(client):
    resp = client.post("/api/rewrite", json={"text": "", "style": "simple"})
    assert resp.status_code == 422


def test_rewrite_invalid_style(client):
    resp = client.post("/api/rewrite", json={"text": "Hello", "style": "poetic"})
    assert resp.status_code == 422


def test_rewrite_cache_hit(client, mock_generate):
    payload = {"text": "Repeat me", "style": "formal"}
    client.post("/api/rewrite", json=payload)
    client.post("/api/rewrite", json=payload)
    assert mock_generate.call_count == 1
