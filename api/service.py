import os, re, asyncio, httpx
from bs4 import BeautifulSoup
from typing import List
from .schema import Product

SERPAPI_KEY = os.getenv("SERPAPI_KEY")

def _extract_weight(text: str):
    if not text: return None
    m = re.search(r'(\d+(\.\d+)?)\s*(g|kg|oz|lb|ml|l)\b', text.lower())
    return m.group(0) if m else None

async def _fetch_serpapi(query: str) -> List[Product]:
    if not SERPAPI_KEY: return []
    url = "https://serpapi.com/search.json"
    params = {"engine": "google_shopping", "q": query, "api_key": SERPAPI_KEY}
    async with httpx.AsyncClient(http2=True, timeout=15) as client:
        r = await client.get(url, params=params)
        r.raise_for_status()
        data = r.json()
    out = []
    for item in data.get("shopping_results", []):
        title = item.get("title")
        price = item.get("price")
        source = item.get("source")
        brand = item.get("product_id") or item.get("brand")
        weight = _extract_weight(title)
        out.append(Product(name=title, brand=brand, price=price, weight=weight, source=source))
    return out

async def _fetch_html(query: str) -> List[Product]:
    url = "https://www.google.com/search"
    params = {"tbm": "shop", "q": query}
    headers = {"User-Agent": "Mozilla/5.0"}
    async with httpx.AsyncClient(http2=True, timeout=15, headers=headers) as client:
        r = await client.get(url, params=params)
        r.raise_for_status()
    soup = BeautifulSoup(r.text, "lxml")
    cards = []
    for el in soup.select("div.sh-dgr__content"):
        title = el.get_text(" ", strip=True)
        weight = _extract_weight(title)
        cards.append(Product(name=title, weight=weight, source="google_html"))
    return cards[:10]

async def search_pipeline(query: str) -> List[Product]:
    res1, res2 = await asyncio.gather(_fetch_serpapi(query), _fetch_html(query))
    combined = (res1 or []) + (res2 or [])
    seen, dedup = set(), []
    for p in combined:
        if p.name not in seen:
            seen.add(p.name)
            dedup.append(p)
    return dedup[:20]
