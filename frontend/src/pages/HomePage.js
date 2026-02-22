import { useState, useEffect } from "react";
import { Package, TrendingUp } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import FilterPanel from "@/components/FilterPanel";
import { Skeleton } from "@/components/ui/skeleton";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    location: "",
    minPrice: "",
    maxPrice: "",
  });

  useEffect(() => {
    fetchCategories();
    fetchLocations();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_URL}/categories`);
      const data = await response.json();
      setCategories(data.categories || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await fetch(`${API_URL}/locations`);
      const data = await response.json();
      setLocations(data.locations || []);
    } catch (error) {
      console.error("Failed to fetch locations:", error);
    }
  };

  const fetchProducts = async (appliedFilters = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      if (appliedFilters.search) params.append("search", appliedFilters.search);
      if (appliedFilters.category) params.append("category", appliedFilters.category);
      if (appliedFilters.location) params.append("location", appliedFilters.location);
      if (appliedFilters.minPrice) params.append("min_price", appliedFilters.minPrice);
      if (appliedFilters.maxPrice) params.append("max_price", appliedFilters.maxPrice);

      const url = `${API_URL}/ads${params.toString() ? `?${params.toString()}` : ""}`;
      const response = await fetch(url);
      const data = await response.json();
      setProducts(data || []);
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchProducts(filters);
  };

  const handleClearFilters = () => {
    setFilters({
      search: "",
      category: "",
      location: "",
      minPrice: "",
      maxPrice: "",
    });
    fetchProducts({});
  };

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center space-y-6 animate-fade-in">
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight">
              НАЙДИ{" "}
              <span className="text-indigo-500">ЛУЧШИЕ</span>{" "}
              ТОВАРЫ
            </h1>
            <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
              Электроника, одежда, мебель — всё в одном месте. 
              Находите выгодные предложения прямо сейчас.
            </p>
            <div className="flex items-center justify-center gap-6 pt-4">
              <div className="flex items-center gap-2 text-zinc-500">
                <Package className="w-5 h-5 text-indigo-500" />
                <span>{products.length} товаров</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-500">
                <TrendingUp className="w-5 h-5 text-lime-400" />
                <span>Актуальные цены</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Products */}
      <section className="pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Filters */}
          <FilterPanel
            categories={categories}
            locations={locations}
            filters={filters}
            setFilters={setFilters}
            onSearch={handleSearch}
            onClear={handleClearFilters}
          />

          {/* Products Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-zinc-900 rounded-lg overflow-hidden">
                  <Skeleton className="aspect-square w-full bg-zinc-800" />
                  <div className="p-4 space-y-3">
                    <Skeleton className="h-5 w-3/4 bg-zinc-800" />
                    <Skeleton className="h-4 w-1/4 bg-zinc-800" />
                    <Skeleton className="h-4 w-1/2 bg-zinc-800" />
                    <Skeleton className="h-6 w-1/3 bg-zinc-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div 
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 stagger-children"
              data-testid="products-grid"
            >
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div 
              className="text-center py-16 animate-fade-in"
              data-testid="empty-state"
            >
              <Package className="w-16 h-16 mx-auto text-zinc-700 mb-4" />
              <h3 className="font-heading text-xl font-semibold text-zinc-400 mb-2">
                Товары не найдены
              </h3>
              <p className="text-zinc-500">
                Попробуйте изменить параметры поиска или сбросить фильтры
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
