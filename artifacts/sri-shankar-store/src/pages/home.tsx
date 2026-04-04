import { useGetFeaturedProducts, useListCategories, useListBanners } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ProductCard } from "@/components/product-card";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

export default function Home() {
  const { data: featuredProducts, isLoading: isLoadingFeatured } = useGetFeaturedProducts();
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();
  const { data: banners, isLoading: isLoadingBanners } = useListBanners();

  const activeBanners = banners?.filter(b => b.active).sort((a, b) => a.sortOrder - b.sortOrder) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Banner Section */}
      <section className="w-full relative bg-muted">
        {isLoadingBanners ? (
          <Skeleton className="w-full aspect-[21/9] md:aspect-[3/1]" />
        ) : activeBanners.length > 0 ? (
          <Carousel className="w-full" opts={{ loop: true }}>
            <CarouselContent>
              {activeBanners.map((banner) => (
                <CarouselItem key={banner.id} className="relative aspect-[21/9] md:aspect-[3/1]">
                  <img 
                    src={banner.imageUrl} 
                    alt={banner.title} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-center">
                    <div className="max-w-3xl px-4 space-y-4">
                      <h1 className="text-4xl md:text-6xl font-serif font-bold text-white drop-shadow-lg">{banner.title}</h1>
                      {banner.subtitle && (
                        <p className="text-xl md:text-2xl text-white/90 font-medium drop-shadow-md">{banner.subtitle}</p>
                      )}
                      {banner.linkUrl && (
                        <div className="pt-4">
                          <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold text-lg px-8">
                            <Link href={banner.linkUrl}>Shop Now</Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            {activeBanners.length > 1 && (
              <>
                <CarouselPrevious className="left-4 bg-white/20 hover:bg-white/40 border-none text-white hidden md:flex" />
                <CarouselNext className="right-4 bg-white/20 hover:bg-white/40 border-none text-white hidden md:flex" />
              </>
            )}
          </Carousel>
        ) : (
          <div className="w-full aspect-[21/9] md:aspect-[3/1] flex items-center justify-center bg-primary text-primary-foreground">
            <div className="text-center space-y-4">
              <h1 className="text-4xl md:text-6xl font-serif font-bold">Welcome to Sri Shankar</h1>
              <p className="text-xl">Your festive clothing destination</p>
            </div>
          </div>
        )}
      </section>

      {/* Categories Section */}
      <section className="py-16 container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-4">Shop by Category</h2>
          <div className="w-24 h-1 bg-secondary mx-auto rounded-full"></div>
        </div>

        {isLoadingCategories ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="aspect-square rounded-lg" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories?.map((category) => (
              <Link key={category.id} href={`/category/${category.slug}`} className="group relative aspect-square overflow-hidden rounded-lg flex items-center justify-center bg-muted">
                {category.imageUrl ? (
                  <img 
                    src={category.imageUrl} 
                    alt={category.name} 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                  />
                ) : (
                  <div className="absolute inset-0 bg-primary/10 transition-colors group-hover:bg-primary/20"></div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                <div className="relative z-10 text-center mt-auto pb-10">
                  <h3 className="text-3xl font-bold text-white mb-2 font-serif">{category.name}</h3>
                  <span className="inline-block bg-secondary text-secondary-foreground px-4 py-1 rounded-full text-sm font-bold opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    Explore Collection
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-10 border-b border-border pb-4">
            <div>
              <h2 className="text-3xl font-serif font-bold text-primary">Festive Arrivals</h2>
              <p className="text-muted-foreground mt-2">Handpicked collections for your celebrations</p>
            </div>
            <Link href="/products" className="text-secondary hover:text-primary font-bold transition-colors hidden sm:block">
              View All →
            </Link>
          </div>

          {isLoadingFeatured ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="aspect-[3/4] rounded-lg" />)}
            </div>
          ) : featuredProducts?.length ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-10">No featured products available.</p>
          )}
          
          <div className="mt-8 text-center sm:hidden">
            <Button asChild variant="outline" className="w-full border-primary text-primary">
              <Link href="/products">View All Products</Link>
            </Button>
          </div>
        </div>
      </section>

      <WhatsAppButton />
    </div>
  );
}
