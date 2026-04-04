import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

export default function Products() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialSearch = searchParams.get("search") || "";

  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState<string>(initialSearch);
  const [priceRange, setPriceRange] = useState<number[]>([0, 20000]);

  const { data: categories } = useListCategories();
  const { data: products, isLoading } = useListProducts({
    category: category !== "all" ? category : undefined,
    search: search || undefined,
    minPrice: priceRange[0],
    maxPrice: priceRange[1],
  });

  // Update search from URL
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("search");
    if (s !== null && s !== search) {
      setSearch(s);
    }
  }, [location]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 shrink-0 space-y-8">
          <div>
            <h3 className="font-bold text-lg mb-4 text-primary font-serif">Categories</h3>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories?.map((c) => (
                  <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-4 text-primary font-serif">Price Range</h3>
            <Slider
              defaultValue={[0, 20000]}
              max={20000}
              step={100}
              value={priceRange}
              onValueChange={setPriceRange}
              className="mb-4"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>₹{priceRange[0]}</span>
              <span>₹{priceRange[1]}</span>
            </div>
          </div>
          
          <Button variant="outline" className="w-full" onClick={() => {
            setCategory("all");
            setSearch("");
            setPriceRange([0, 20000]);
            window.history.pushState({}, '', '/products');
          }}>
            Clear Filters
          </Button>
        </aside>

        {/* Product Grid */}
        <main className="flex-1">
          <div className="mb-6">
            <h1 className="text-3xl font-bold font-serif text-primary">
              {search ? `Search results for "${search}"` : "All Collections"}
            </h1>
            <p className="text-muted-foreground mt-2">
              {products?.length || 0} items found
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Skeleton key={i} className="aspect-[3/4] rounded-lg" />)}
            </div>
          ) : products?.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/50 rounded-lg">
              <p className="text-xl text-muted-foreground">No products found matching your criteria.</p>
              <Button variant="outline" className="mt-4" onClick={() => {
                setCategory("all");
                setSearch("");
                setPriceRange([0, 20000]);
              }}>
                Clear Filters
              </Button>
            </div>
          )}
        </main>
      </div>
      <WhatsAppButton />
    </div>
  );
}
