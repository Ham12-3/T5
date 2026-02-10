def test_qa_basic(client):
    resp = client.post("/api/qa", json={
        "context": "The sky is blue because of Rayleigh scattering.",
        "question": "Why is the sky blue?",
    })
    assert resp.status_code == 200
    assert resp.json()["answer"] == "mocked output"


def test_qa_empty_context(client):
    resp = client.post("/api/qa", json={"context": "", "question": "Why?"})
    assert resp.status_code == 422


def test_qa_empty_question(client):
    resp = client.post("/api/qa", json={"context": "Some text", "question": ""})
    assert resp.status_code == 422


def test_qa_cache_hit(client, mock_generate):
    payload = {"context": "Roses are red.", "question": "What color?"}
    client.post("/api/qa", json=payload)
    client.post("/api/qa", json=payload)
    assert mock_generate.call_count == 1
