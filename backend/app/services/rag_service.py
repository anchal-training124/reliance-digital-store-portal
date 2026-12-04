import os
from functools import lru_cache
from pathlib import Path

import chromadb
from chromadb.utils.embedding_functions import DefaultEmbeddingFunction

from app.models import RagDocument, RagSearchResult


@lru_cache(maxsize=1)
def getCollection():
    defaultPath = Path(__file__).resolve().parents[2] / "data" / "chroma"
    persistPath = Path(
        os.environ.get("CHROMA_PERSIST_DIRECTORY", str(defaultPath))
    ).expanduser()
    client = chromadb.PersistentClient(path=str(persistPath))
    return client.get_or_create_collection(
        name="reliance_rag",
        metadata={"hnsw:space": "cosine"},
        embedding_function=DefaultEmbeddingFunction(),
    )


def upsertDocuments(documents: list[RagDocument]) -> int:
    if any(not document.text.strip() for document in documents):
        raise ValueError("Document text must contain non-whitespace characters")
    documentIds = [document.id for document in documents]
    if len(documentIds) != len(set(documentIds)):
        raise ValueError("Document IDs must be unique within a request")

    collection = getCollection()
    collection.upsert(
        ids=documentIds,
        documents=[document.text.strip() for document in documents],
        metadatas=[document.metadata or None for document in documents],
    )
    return len(documents)


def queryDocuments(query: str, topK: int) -> list[RagSearchResult]:
    normalizedQuery = query.strip()
    if not normalizedQuery:
        raise ValueError("Query must contain non-whitespace characters")

    collection = getCollection()
    documentCount = collection.count()
    if documentCount == 0:
        return []

    results = collection.query(
        query_texts=[normalizedQuery],
        n_results=min(topK, documentCount),
        include=["documents", "metadatas", "distances"],
    )
    return [
        RagSearchResult(
            id=documentId,
            text=text,
            metadata=metadata or {},
            distance=float(distance),
        )
        for documentId, text, metadata, distance in zip(
            results["ids"][0],
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0],
        )
    ]
