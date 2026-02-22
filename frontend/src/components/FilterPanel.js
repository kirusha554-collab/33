import { Search, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FilterPanel = ({
  categories,
  locations,
  filters,
  setFilters,
  onSearch,
  onClear,
}) => {
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const hasActiveFilters =
    filters.search ||
    filters.category ||
    filters.location ||
    filters.minPrice ||
    filters.maxPrice;

  return (
    <div
      className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 md:p-6 space-y-4"
      data-testid="filter-panel"
    >
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
        <Input
          type="text"
          placeholder="Поиск товаров..."
          value={filters.search || ""}
          onChange={(e) => handleFilterChange("search", e.target.value)}
          className="pl-10 bg-zinc-900 border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500/50"
          data-testid="search-input"
        />
      </div>

      {/* Filters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Category */}
        <div className="space-y-2">
          <label className="text-sm text-zinc-400 font-medium">Категория</label>
          <Select
            value={filters.category || "all"}
            onValueChange={(value) =>
              handleFilterChange("category", value === "all" ? "" : value)
            }
          >
            <SelectTrigger
              className="bg-zinc-900 border-zinc-800"
              data-testid="category-select"
            >
              <SelectValue placeholder="Все категории" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800">
              <SelectItem value="all">Все категории</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Location */}
        <div className="space-y-2">
          <label className="text-sm text-zinc-400 font-medium">Локация</label>
          <Select
            value={filters.location || "all"}
            onValueChange={(value) =>
              handleFilterChange("location", value === "all" ? "" : value)
            }
          >
            <SelectTrigger
              className="bg-zinc-900 border-zinc-800"
              data-testid="location-select"
            >
              <SelectValue placeholder="Все города" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800">
              <SelectItem value="all">Все города</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Min Price */}
        <div className="space-y-2">
          <label className="text-sm text-zinc-400 font-medium">Цена от</label>
          <Input
            type="number"
            placeholder="0"
            value={filters.minPrice || ""}
            onChange={(e) => handleFilterChange("minPrice", e.target.value)}
            className="bg-zinc-900 border-zinc-800"
            data-testid="min-price-input"
          />
        </div>

        {/* Max Price */}
        <div className="space-y-2">
          <label className="text-sm text-zinc-400 font-medium">Цена до</label>
          <Input
            type="number"
            placeholder="999999"
            value={filters.maxPrice || ""}
            onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
            className="bg-zinc-900 border-zinc-800"
            data-testid="max-price-input"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 pt-2">
        <Button
          onClick={onSearch}
          className="bg-indigo-500 hover:bg-indigo-600 text-white"
          data-testid="apply-filters-btn"
        >
          <Filter className="w-4 h-4 mr-2" />
          Применить фильтры
        </Button>

        {hasActiveFilters && (
          <Button
            onClick={onClear}
            variant="outline"
            className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            data-testid="clear-filters-btn"
          >
            <X className="w-4 h-4 mr-2" />
            Сбросить
          </Button>
        )}
      </div>
    </div>
  );
};

export default FilterPanel;
