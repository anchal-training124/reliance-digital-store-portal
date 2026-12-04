from pydantic import BaseModel, Field, StrictInt


class Product(BaseModel):
    id: int
    name: str
    category: str
    price: float = Field(gt=0)
    stock_quantity: int = Field(ge=0)
    active: bool = True


class StockUpdate(BaseModel):
    stock_quantity: StrictInt = Field(ge=0)


class RagDocument(BaseModel):
    id: str = Field(min_length=1, max_length=200)
    text: str = Field(min_length=1, max_length=20000)
    metadata: dict[str, str | int | float | bool] = Field(default_factory=dict)


class RagIngestRequest(BaseModel):
    documents: list[RagDocument] = Field(min_length=1, max_length=100)


class RagIngestResponse(BaseModel):
    indexed_count: int


class RagQueryRequest(BaseModel):
    query: str = Field(min_length=1, max_length=2000)
    top_k: int = Field(default=5, ge=1, le=20)


class RagSearchResult(BaseModel):
    id: str
    text: str
    metadata: dict[str, str | int | float | bool]
    distance: float
