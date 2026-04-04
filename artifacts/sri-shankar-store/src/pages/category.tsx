import { useListProducts, useListCategories, getListProductsQueryKey } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { useParams, Link } from "wouter";

export default function Category() {
  const { slug } = useParams<{ slug: string }>();

  const { data: categories } = useListCategories();
  const category = categories?.find(c => c.slug === slug);

  const { data: products, isLoading } = useListProducts(
    { category: slug },
    { query: { queryKey: getListProductsQueryKey({ category: slug }) } }
  );

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mb-8">
        <nav className="text-sm text-muted-foreground mb-3">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground font-medium">{category?.name ?? slug}</span>
        </nav>
        <h1 className="text-3xl font-serif font-bold text-primary">
          {category?.name ?? slug} Collection
        </h1>
        {category && (
          <p className="text-muted-foreground mt-2">{category.productCount} products available</p>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <Skeleton key={i} className="aspect-[3/4] rounded-lg" />)}
        </div>
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-muted-foreground text-lg">No products found in this category.</p>
        </div>
      )}
      <WhatsAppButton />
    </div>
  );
}
