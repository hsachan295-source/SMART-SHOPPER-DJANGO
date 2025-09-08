from pydantic import BaseModel, Field
from typing import List, Optional

class Product(BaseModel):
    name: str
    brand: Optional[str] = None
    price: Optional[str] = None
    weight: Optional[str] = None
    source: Optional[str] = None

class SearchResponse(BaseModel):
    query: str
    results: List[Product] = Field(default_factory=list)
