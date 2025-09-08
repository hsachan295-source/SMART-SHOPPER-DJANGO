import os
from django.http import JsonResponse
import httpx

SERPAPI_KEY = os.getenv("SERPAPI_KEY")

async def search_products(request):
    query = request.GET.get("query", "")

    if not query:
        return JsonResponse({"error": "No query provided"}, status=400)

    if not SERPAPI_KEY:
        return JsonResponse({"error": "SERPAPI_KEY is missing in .env"}, status=500)

    url = "https://serpapi.com/search.json"
    params = {
        "engine": "google_shopping",
        "q": query,
        "api_key": SERPAPI_KEY,
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, timeout=20)
            response.raise_for_status()
            data = response.json()
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

    results = []
    for item in data.get("shopping_results", []):
        results.append({
    "title": item.get("title"),
    "price": item.get("price"),
    "source": item.get("source"),
    "link": item.get("link") or item.get("product_link"),  # yaha fix
})


    return JsonResponse({"results": results})


