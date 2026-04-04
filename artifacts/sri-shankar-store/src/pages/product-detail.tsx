import { useGetProduct, useAddToCart, useAddToWishlist, useGetWishlist, useRemoveFromWishlist } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingCart, Heart, MessageCircle, Star, Phone } from "lucide-react";
import { formatPrice, calculateDiscountedPrice } from "@/lib/format";
import { useSession } from "@/hooks/use-session";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { WhatsAppButton } from "@/components/whatsapp-button";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = parseInt(id || "0", 10);
  const sessionId = useSession();
  const queryClient = useQueryClient();
  
  const { data: product, isLoading } = useGetProduct(productId, { query: { enabled: !!productId } });
  const { data: wishlist } = useGetWishlist({ query: { enabled: !!sessionId } });
  
  const addToCart = useAddToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return <div className="container mx-auto px-4 py-20 text-center text-xl">Product not found</div>;
  }

  const displayImage = selectedImage || product.imageUrl;
  const allImages = [product.imageUrl, ...(product.images || [])].filter(Boolean);
  const discountedPrice = calculateDiscountedPrice(product.price, product.discountPercent);
  
  const isWishlisted = wishlist?.some(item => item.productId === product.id);
  const wishlistItemId = wishlist?.find(item => item.productId === product.id)?.id;

  const handleAddToCart = () => {
    addToCart.mutate(
      { data: { productId: product.id, quantity, sessionId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['/api/cart'] });
          toast.success("Added to cart");
        }
      }
    );
  };

  const handleToggleWishlist = () => {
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
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-[3/4] relative rounded-lg overflow-hidden bg-muted border border-border">
            <img src={displayImage} alt={product.name} className="w-full h-full object-cover" />
            {product.discountPercent ? (
              <Badge className="absolute top-4 left-4 bg-destructive text-destructive-foreground hover:bg-destructive text-lg px-3 py-1 font-bold">
                {product.discountPercent}% OFF
              </Badge>
            ) : null}
          </div>
          {allImages.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {allImages.map((img, i) => (
                <button 
                  key={i} 
                  onClick={() => setSelectedImage(img)}
                  className={`relative w-20 h-24 flex-shrink-0 rounded-md overflow-hidden border-2 transition-all ${displayImage === img ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          {product.categoryName && (
            <div className="text-secondary font-bold text-sm uppercase tracking-wider mb-2">
              {product.categoryName}
            </div>
          )}
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">
            {product.name}
          </h1>
          
          {/* Ratings */}
          <div className="flex items-center gap-2 mb-4 text-sm">
            <div className="flex items-center text-secondary">
              {[1, 2, 3, 4, 5].map(star => (
                <Star key={star} className={`h-4 w-4 ${star <= (product.rating || 0) ? 'fill-current' : 'text-muted-foreground'}`} />
              ))}
            </div>
            <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
          </div>

          {/* Price */}
          <div className="mb-6 flex items-end gap-3">
            <span className="text-3xl font-bold">{formatPrice(discountedPrice)}</span>
            {product.discountPercent ? (
              <span className="text-xl text-muted-foreground line-through mb-1">{formatPrice(product.price)}</span>
            ) : null}
          </div>

          <div className="prose prose-sm md:prose-base text-muted-foreground mb-8">
            <p>{product.description}</p>
          </div>

          <div className="mt-auto space-y-6">
            <div className="flex items-center gap-4">
              <div className="font-medium">Stock:</div>
              {product.stock > 0 ? (
                <div className="text-green-600 font-medium">In Stock ({product.stock} available)</div>
              ) : (
                <div className="text-destructive font-medium">Out of Stock</div>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center border border-border rounded-md">
                <button 
                  className="px-4 py-2 hover:bg-muted disabled:opacity-50"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <span className="px-4 py-2 font-medium min-w-[3rem] text-center border-x border-border">{quantity}</span>
                <button 
                  className="px-4 py-2 hover:bg-muted disabled:opacity-50"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                >
                  +
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button 
                size="lg" 
                className="w-full text-lg h-14 bg-primary hover:bg-primary/90"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className={`w-full text-lg h-14 border-2 ${isWishlisted ? 'border-primary text-primary' : 'border-border'}`}
                onClick={handleToggleWishlist}
              >
                <Heart className={`mr-2 h-5 w-5 ${isWishlisted ? 'fill-current' : ''}`} /> 
                {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
              <Button asChild variant="outline" className="w-full text-green-600 border-green-600 hover:bg-green-50">
                <a href={`https://wa.me/919876543210?text=I'm interested in ${product.name} (ID: ${product.id})`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-5 w-5" /> Inquire on WhatsApp
                </a>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <a href="tel:+919876543210">
                  <Phone className="mr-2 h-5 w-5" /> Call Store
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <WhatsAppButton />
    </div>
  );
}
