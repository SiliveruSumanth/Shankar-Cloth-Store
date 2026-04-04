import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { formatPrice, calculateDiscountedPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddToCart, useAddToWishlist, useGetWishlist, useRemoveFromWishlist } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const sessionId = useSession();
  const queryClient = useQueryClient();
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  
  const { data: wishlist } = useGetWishlist(sessionId, { query: { enabled: !!sessionId } });
  
  const isWishlisted = wishlist?.some(item => item.productId === product.id);
  const wishlistItemId = wishlist?.find(item => item.productId === product.id)?.id;

  const discountedPrice = calculateDiscountedPrice(product.price, product.discountPercent);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart.mutate(
      { data: { productId: product.id, quantity: 1, sessionId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
          toast.success("Added to cart");
        }
      }
    );
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isWishlisted && wishlistItemId) {
      removeFromWishlist.mutate(
        { id: wishlistItemId },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
            toast.success("Removed from wishlist");
          }
        }
      );
    } else {
      addToWishlist.mutate(
        { data: { productId: product.id, sessionId } },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['/api/wishlist'] });
            toast.success("Added to wishlist");
          }
        }
      );
    }
  };

  return (
    <Link href={`/products/${product.id}`} className="group flex flex-col bg-card rounded-lg overflow-hidden border border-border hover:shadow-lg transition-all hover:-translate-y-1">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
        />
        {product.discountPercent ? (
          <Badge className="absolute top-2 left-2 bg-destructive text-destructive-foreground hover:bg-destructive font-bold">
            {product.discountPercent}% OFF
          </Badge>
        ) : null}
        <button 
          onClick={handleToggleWishlist}
          className="absolute top-2 right-2 p-2 rounded-full bg-background/80 backdrop-blur-sm text-muted-foreground hover:text-primary transition-colors z-10"
        >
          <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-primary text-primary' : ''}`} />
        </button>
      </div>
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-semibold text-lg line-clamp-1 mb-1 group-hover:text-primary transition-colors">{product.name}</h3>
        {product.categoryName && (
          <p className="text-sm text-muted-foreground mb-2">{product.categoryName}</p>
        )}
        <div className="mt-auto flex items-center justify-between">
          <div>
            <span className="font-bold text-lg">{formatPrice(discountedPrice)}</span>
            {product.discountPercent ? (
              <span className="text-sm text-muted-foreground line-through ml-2">{formatPrice(product.price)}</span>
            ) : null}
          </div>
          <Button size="icon" variant="secondary" onClick={handleAddToCart} className="rounded-full h-10 w-10 shrink-0">
            <ShoppingCart className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </Link>
  );
}
