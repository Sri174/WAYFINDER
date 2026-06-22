import { useState } from "react";
import { motion } from "framer-motion";
import { Search as SearchIcon, Filter, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Search() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | undefined>();
  const [inStockOnly, setInStockOnly] = useState(false);

  const { data: categories } = useListCategories();
  
  const { data: products, isLoading } = useListProducts({
    q: query || undefined,
    categoryId: activeCategory,
    inStock: inStockOnly ? true : undefined,
  });

  return (
    <div className="p-4 md:p-8 space-y-6 flex flex-col h-full">
      <div className="sticky top-16 z-30 bg-[#0a0a0f]/90 backdrop-blur-xl pt-4 pb-4 border-b border-white/5 -mx-4 px-4 md:mx-0 md:px-0">
        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <SearchIcon className="text-cyan-400 w-5 h-5" />
          </div>
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="pl-10 h-14 bg-white/5 border-cyan-500/30 focus-visible:ring-cyan-500 text-lg rounded-xl shadow-[0_0_15px_rgba(0,229,255,0.05)]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <Button 
            variant="outline" 
            size="sm" 
            className="rounded-full bg-white/5 border-white/10 shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Filters
          </Button>
          
          <Badge 
            variant={inStockOnly ? "default" : "outline"}
            className={`cursor-pointer rounded-full px-4 py-1 shrink-0 text-sm ${inStockOnly ? 'bg-cyan-500 text-black hover:bg-cyan-400' : 'bg-transparent border-white/20'}`}
            onClick={() => setInStockOnly(!inStockOnly)}
          >
            In Stock
          </Badge>

          <Badge 
            variant={!activeCategory ? "default" : "outline"}
            className={`cursor-pointer rounded-full px-4 py-1 shrink-0 text-sm ${!activeCategory ? 'bg-violet-600 text-white hover:bg-violet-500' : 'bg-transparent border-white/20'}`}
            onClick={() => setActiveCategory(undefined)}
          >
            All Categories
          </Badge>

          {categories?.map(cat => (
            <Badge 
              key={cat.id}
              variant={activeCategory === cat.id ? "default" : "outline"}
              className={`cursor-pointer rounded-full px-4 py-1 shrink-0 text-sm ${activeCategory === cat.id ? 'bg-violet-600 text-white hover:bg-violet-500' : 'bg-transparent border-white/20'}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.name}
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex-1">
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-64 rounded-2xl bg-white/5" />)}
          </div>
        ) : products?.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <SearchIcon className="w-8 h-8 text-gray-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No products found</h3>
            <p className="text-gray-400">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {products?.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
