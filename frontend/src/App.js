import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Filter,
  Heart,
  Star,
  ShoppingCart,
  Zap,
  Eye,
  ExternalLink,
  X,
  Grid,
  List,
} from "lucide-react";

function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState(new Set());
  const [cart, setCart] = useState([]);
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("relevance");
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [selectedSource, setSelectedSource] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const inputRef = useRef(null);

  // Load saved data
  useEffect(() => {
    const savedFavorites = JSON.parse(localStorage.getItem("favorites") || "[]");
    const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    const savedHistory = JSON.parse(
      localStorage.getItem("searchHistory") || "[]"
    );

    setFavorites(new Set(savedFavorites));
    setCart(savedCart);
    setSearchHistory(savedHistory);
  }, []);

  // Save favorites
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify([...favorites]));
  }, [favorites]);

  // Save cart
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Save history
  useEffect(() => {
    localStorage.setItem("searchHistory", JSON.stringify(searchHistory));
  }, [searchHistory]);

  const handleSearch = async (searchQuery = query) => {
    if (!searchQuery.trim()) return;

    setLoading(true);

    if (!searchHistory.includes(searchQuery)) {
      setSearchHistory((prev) => [searchQuery, ...prev.slice(0, 9)]);
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/search?query=${encodeURIComponent(
          searchQuery
        )}`
      );
      const data = await response.json();
      setResults(data.results || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      setResults([
        {
          title: "Premium Wireless Headphones",
          price: "$199.99",
          source: "TechStore",
          link: "#",
          rating: 4.5,
          image: "/api/placeholder/200/200",
        },
        {
          title: "Smart Fitness Watch",
          price: "$299.99",
          source: "FitnessHub",
          link: "#",
          rating: 4.8,
          image: "/api/placeholder/200/200",
        },
      ]);
    }
    setLoading(false);
    setShowHistory(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const toggleFavorite = (item, index) => {
    const itemId = `${item.title}-${index}`;
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(itemId)) {
        newFavorites.delete(itemId);
      } else {
        newFavorites.add(itemId);
      }
      return newFavorites;
    });
  };

  const addToCart = (item) => {
    setCart((prev) => [...prev, { ...item, id: Date.now() }]);
  };

  const filteredAndSortedResults = results
    .filter((item) => {
      if (selectedSource === "all") return true;
      return item.source === selectedSource;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return (
            parseFloat(a.price.replace(/[^0-9.]/g, "")) -
            parseFloat(b.price.replace(/[^0-9.]/g, ""))
          );
        case "price-high":
          return (
            parseFloat(b.price.replace(/[^0-9.]/g, "")) -
            parseFloat(a.price.replace(/[^0-9.]/g, ""))
          );
        case "rating":
          return (b.rating || 0) - (a.rating || 0);
        default:
          return 0;
      }
    });

  const uniqueSources = [...new Set(results.map((item) => item.source))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="glass-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="btn-gradient p-2 rounded-xl shadow-lg animate-float">
              <ShoppingCart className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold gradient-text animate-slide-in">
              Smart Shopper Pro
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="glass-card px-4 py-2 rounded-lg flex items-center space-x-2 hover-lift"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg ${
                  viewMode === "grid"
                    ? "btn-gradient text-white"
                    : "glass-card hover-lift"
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg ${
                  viewMode === "list"
                    ? "btn-gradient text-white"
                    : "glass-card hover-lift"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <div className="relative glass-card p-2 rounded-full">
              <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5 absolute -top-2 -right-2">
                {cart.length}
              </span>
              <ShoppingCart className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Search Section */}
        <div className="mb-8">
          <div className="relative max-w-2xl mx-auto glass-card p-2 rounded-2xl">
            <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              onFocus={() => setShowHistory(true)}
              placeholder="Search for products, brands, or categories..."
              className="w-full pl-12 pr-28 py-4 text-lg bg-transparent focus:outline-none"
            />
            <button
              onClick={() => handleSearch()}
              disabled={loading}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 btn-gradient px-6 py-2 rounded-xl flex items-center space-x-2"
            >
              {loading ? (
                <div className="loading-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Search</span>
                </>
              )}
            </button>
          </div>

          {/* Search History */}
          {showHistory && searchHistory.length > 0 && (
            <div className="absolute left-1/2 transform -translate-x-1/2 mt-3 w-full max-w-2xl glass-card rounded-xl shadow-xl z-20">
              <div className="p-3 border-b border-gray-100 flex justify-between items-center">
                <span className="font-semibold gradient-text">
                  Recent Searches
                </span>
                <button
                  onClick={() => setShowHistory(false)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {searchHistory.map((item, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setQuery(item);
                    handleSearch(item);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results */}
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              : "space-y-4"
          }
        >
          {filteredAndSortedResults.map((item, index) => {
            const itemId = `${item.title}-${index}`;
            const isFavorite = favorites.has(itemId);

            return (
              <div
                key={index}
                className="card-enhanced rounded-2xl p-5 hover-lift animate-slide-in"
              >
                <div className="flex flex-col space-y-4">
                  <div className="relative">
                    <div className="w-full h-40 bg-gradient-to-br from-gray-200 to-gray-300 rounded-xl flex items-center justify-center">
                      <Eye className="w-12 h-12 text-gray-400" />
                    </div>
                    <button
                      onClick={() => toggleFavorite(item, index)}
                      className={`absolute top-3 right-3 p-2 rounded-full shadow-lg ${
                        isFavorite
                          ? "bg-red-500 text-white"
                          : "glass-card hover:text-red-500"
                      }`}
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          isFavorite ? "fill-current" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <h3 className="text-lg font-bold gradient-text-secondary line-clamp-2">
                    {item.title}
                  </h3>

                  <div className="flex items-center justify-between">
                    <p className="text-2xl font-bold text-green-600">
                      {item.price}
                    </p>
                    {item.rating && (
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">
                          {item.rating}
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-sm text-gray-500">Source: {item.source}</p>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => addToCart(item)}
                      className="flex-1 btn-gradient py-2 px-4 rounded-lg flex items-center justify-center space-x-2"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-card p-2 rounded-lg hover-lift"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {!loading && results.length === 0 && query && (
          <div className="text-center py-16 glass-card rounded-2xl">
            <div className="bg-gray-100 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold gradient-text-secondary mb-2">
              No results found
            </h3>
            <p className="text-gray-500">
              Try adjusting your search terms or filters
            </p>
          </div>
        )}

        {/* Cart Summary */}
        {cart.length > 0 && (
          <div className="fixed bottom-6 right-6 glass-card rounded-2xl shadow-2xl p-4 max-w-sm animate-bounce-in">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold gradient-text">
                Cart ({cart.length} items)
              </h4>
              <button
                onClick={() => setCart([])}
                className="text-gray-400 hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {cart.slice(-3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="truncate flex-1 mr-2">{item.title}</span>
                  <span className="font-semibold text-green-600">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;


