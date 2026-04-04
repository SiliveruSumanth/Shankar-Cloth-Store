import { useGetWishlist, useRemoveFromWishlist, useAddToCart, getGetWishlistQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";
import { formatPrice, calculateDiscountedPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, ShoppingBag } from "lucide-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { useToast } from "@/hooks/use-toast";

export default function Wishlist() {
  const sessionId = useSession();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: wishlistItems, isLoading } = useGetWishlist(
    { query: { enabled: !!sessionId, queryKey: getGetWishlistQueryKey() } }
  );

  const removeFromWishlist = useRemoveFromWishlist();
  const addToCart = useAddToCart();

  const handleRemove = (productId: number) => {
    removeFromWishlist.mutate(
      { productId },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() }) }
    );
  };

  const handleAddToCart = (productId: number) => {
    addToCart.mutate(
      { data: { productId, quantity: 1, sessionId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
          toast({ title: "Added to cart", description: "Item added to your cart." });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-serif font-bold text-primary mb-8">Wishlist</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="aspect-[3/4] rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (!wishlistItems || wishlistItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Heart className="w-20 h-20 text-muted-foreground mx-auto mb-6" />
        <h2 className="text-2xl font-serif font-bold text-foreground mb-3">Your wishlist is empty</h2>
        <p className="text-muted-foreground mb-8">Save items you love to your wishlist.</p>
        <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Link href="/products">Browse Products</Link>
        </Button>
        <WhatsAppButton />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-serif font-bold text-primary mb-8">Wishlist ({wishlistItems.length})</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {wishlistItems.map((item) => {
          const discountedPrice = calculateDiscountedPrice(item.product.price, item.product.discountPercent);
          return (
            <div key={item.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm group">
              <div className="relative aspect-[3/4] overflow-hidden">
                <Link href={`/products/${item.productId}`}>
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
                  />
                </Link>
                {item.product.discountPercent && (
                  <div className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-1 rounded-full">
                    {item.product.discountPercent}% OFF
                  </div>
                )}
                <button
                  onClick={() => handleRemove(item.productId)}
                  className="absolute top-2 right-2 bg-white/90 rounded-full p-2 shadow hover:bg-white transition-colors"
                >
                  <Heart className="w-4 h-4 text-destructive fill-destructive" />
                </button>
              </div>
              <div className="p-3">
                <Link href={`/products/${item.productId}`}>
                  <h3 className="font-medium text-sm text-foreground hover:text-primary transition-colors line-clamp-2 cursor-pointer mb-1">{item.product.name}</h3>
                </Link>
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="font-bold text-primary">{formatPrice(discountedPrice)}</span>
                  {item.product.discountPercent && (
                    <span className="text-xs text-muted-foreground line-through">{formatPrice(item.product.price)}</span>
                  )}
                </div>
                <Button
                  size="sm"
                  className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 text-xs font-bold"
                  onClick={() => handleAddToCart(item.productId)}
                >
                  <ShoppingBag className="w-3.5 h-3.5 mr-1" /> Add to Cart
                </Button>
              </div>
            </div>
          );
        })}
      </div>
      <WhatsAppButton />
    </div>
  );
}
