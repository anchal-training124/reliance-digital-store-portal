import chromadb
import pytest
from chromadb.api.types import Documents, Embeddings
from fastapi.testclient import TestClient

from app.main import app
from app.services import rag_service

client = TestClient(app)


class TestEmbeddingFunction:
    def name(self) -> str:
        return "test-embedding"

    def __call__(self, input: Documents) -> Embeddings:
        vectors = []
        for text in input:
            terms = set(text.casefold().split())
            vectors.append(
                [
                    float(bool(terms & {"headphone", "headphones", "audio"})),
                    float(bool(terms & {"television", "tv", "screen"})),
                    float(bool(terms & {"warranty", "repair", "coverage"})),
                ]
            )
        return vectors

    def embed_query(self, input: Documents) -> Embeddings:
        return self(input)


@pytest.fixture
def ragCollection(tmp_path, monkeypatch):
    chromaClient = chromadb.PersistentClient(path=str(tmp_path / "chroma"))
    collection = chromaClient.get_or_create_collection(
        name="test_reliance_rag",
        metadata={"hnsw:space": "cosine"},
        embedding_function=TestEmbeddingFunction(),
    )
    monkeypatch.setattr(rag_service, "getCollection", lambda: collection)
    return collection


def test_ingest_and_query_returns_relevant_persisted_document(
    ragCollection, monkeypatch
):
    monkeypatch.setenv("RAG_INGEST_API_KEY", "test-ingest-key")
    ingestResponse = client.post(
        "/api/rag/documents",
        headers={"X-RAG-Ingest-Key": "test-ingest-key"},
        json={
            "documents": [
                {
                    "id": "audio-warranty",
                    "text": "Headphone warranty includes repair coverage.",
                    "metadata": {"source": "manual-1", "section": "Warranty"},
                },
                {
                    "id": "television-setup",
                    "text": "Connect the television to the screen stand.",
                    "metadata": {"source": "manual-2", "section": "Setup"},
                },
            ]
        },
    )

    assert ingestResponse.status_code == 200
    assert ingestResponse.json() == {"indexed_count": 2}

    queryResponse = client.post(
        "/api/rag/query",
        json={"query": "What is the headphone warranty coverage?", "top_k": 1},
    )

    assert queryResponse.status_code == 200
    assert queryResponse.json()[0]["id"] == "audio-warranty"
    assert queryResponse.json()[0]["metadata"]["section"] == "Warranty"


def test_ingestion_requires_configured_key(monkeypatch):
    monkeypatch.delenv("RAG_INGEST_API_KEY", raising=False)

    response = client.post(
        "/api/rag/documents",
        headers={"X-RAG-Ingest-Key": "any-key"},
        json={"documents": [{"id": "doc-1", "text": "A store policy."}]},
    )

    assert response.status_code == 503


def test_ingestion_rejects_incorrect_key(monkeypatch):
    monkeypatch.setenv("RAG_INGEST_API_KEY", "correct-key")

    response = client.post(
        "/api/rag/documents",
        headers={"X-RAG-Ingest-Key": "incorrect-key"},
        json={"documents": [{"id": "doc-1", "text": "A store policy."}]},
    )

    assert response.status_code == 401


def test_ingestion_rejects_duplicate_document_ids(monkeypatch):
    monkeypatch.setenv("RAG_INGEST_API_KEY", "test-ingest-key")

    response = client.post(
        "/api/rag/documents",
        headers={"X-RAG-Ingest-Key": "test-ingest-key"},
        json={
            "documents": [
                {"id": "duplicate", "text": "First version."},
                {"id": "duplicate", "text": "Second version."},
            ]
        },
    )

    assert response.status_code == 422
    assert response.json()["detail"] == "Document IDs must be unique within a request"


def test_ingestion_without_metadata_uses_empty_metadata_response(
    ragCollection, monkeypatch
):
    monkeypatch.setenv("RAG_INGEST_API_KEY", "test-ingest-key")
    ingestResponse = client.post(
        "/api/rag/documents",
        headers={"X-RAG-Ingest-Key": "test-ingest-key"},
        json={"documents": [{"id": "policy-no-metadata", "text": "Store policy text"}]},
    )

    assert ingestResponse.status_code == 200
    queryResponse = client.post(
        "/api/rag/query",
        json={"query": "Store policy text"},
    )

    assert queryResponse.status_code == 200
    assert queryResponse.json()[0]["metadata"] == {}


def test_query_returns_empty_results_when_collection_is_empty(ragCollection):
    response = client.post("/api/rag/query", json={"query": "warranty"})

    assert response.status_code == 200
    assert response.json() == []


@pytest.mark.parametrize(
    "payload",
    [
        {"query": ""},
        {"query": "warranty", "top_k": 0},
        {"query": "warranty", "top_k": 21},
    ],
)
def test_query_rejects_invalid_input(payload):
    response = client.post("/api/rag/query", json=payload)

    assert response.status_code == 422
