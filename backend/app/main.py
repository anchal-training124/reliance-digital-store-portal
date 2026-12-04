import os
import secrets

from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.models import (
    Product,
    RagIngestRequest,
    RagIngestResponse,
    RagQueryRequest,
    RagSearchResult,
    StockUpdate,
)
from app.services.product_service import (
    get_product,
    list_low_stock_products,
    list_products,
    update_product_stock,
)
from app.services.rag_service import queryDocuments, upsertDocuments

app = FastAPI(title="Reliance Digital Store Operations API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5180"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


def requireRagIngestKey(
    ragIngestKey: str | None = Header(default=None, alias="X-RAG-Ingest-Key"),
):
    expectedKey = os.environ.get("RAG_INGEST_API_KEY")
    if not expectedKey:
        raise HTTPException(
            status_code=503,
            detail="RAG ingestion is disabled; configure RAG_INGEST_API_KEY",
        )
    if ragIngestKey is None or not secrets.compare_digest(ragIngestKey, expectedKey):
        raise HTTPException(status_code=401, detail="Invalid or missing ingestion key")


@app.post(
    "/api/rag/documents",
    response_model=RagIngestResponse,
    dependencies=[Depends(requireRagIngestKey)],
)
def ingest_rag_documents(request: RagIngestRequest):
    try:
        indexedCount = upsertDocuments(request.documents)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    return {"indexed_count": indexedCount}


@app.post("/api/rag/query", response_model=list[RagSearchResult])
def search_rag_documents(request: RagQueryRequest):
    try:
        return queryDocuments(request.query, request.top_k)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error


@app.get("/api/products", response_model=list[Product])
def get_products(search: str | None = None):
    return list_products(search)


@app.get("/api/products/low-stock", response_model=list[Product])
def get_low_stock_products(threshold: int = Query(default=5, ge=0)):
    return list_low_stock_products(threshold)


@app.put("/api/products/{product_id}/stock", response_model=Product)
def update_product_stock_by_id(product_id: int, stock_update: StockUpdate):
    product = update_product_stock(product_id, stock_update.stock_quantity)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.get("/api/products/{product_id}", response_model=Product)
def get_product_by_id(product_id: int):
    product = get_product(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product
