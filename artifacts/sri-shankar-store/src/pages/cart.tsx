import { useGetCart, useUpdateCartItem, useRemoveCartItem, useClearCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";
import { formatPrice, calculateDiscountedPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { WhatsAppButton } from "@/components/whatsapp-button";

export default function Cart() {
  const sessionId = useSession();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: cartItems, isLoading } = useGetCart(
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey() } }
  );

  const updateCartItem = useUpdateCartItem();
  const removeCartItem = useRemoveCartItem();
  const clearCart = useClearCart();

  const handleQuantityChange = (id: number, newQty: number) => {
    if (newQty < 1) return;
    updateCartItem.mutate(
      { id, data: { quantity: newQty } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) }
    );
  };

  const handleRemove = (id: number) => {
    removeCartItem.mutate(
      { id },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) }
    );
  };

  const handleClear = () => {
    clearCart.mutate(
      undefined,
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() }) }
    );
  };

  const subtotal = cartItems?.reduce((sum, item) => {
    const price = calculateDiscountedPrice(item.product.price, item.product.discountPercent);
    return sum + price * item.quantity;
  }, 0) ?? 0;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-serif font-bold text-primary mb-8">Your Cart</h1>
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 rounded-lg" />)}
        </div>
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-20 h-20 text-muted-foreground mx-auto mb-6" />
        <h2 className="text-2xl font-serif font-bold text-foreground mb-3">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8">Add some products to your cart to get started.</p>
        <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Link href="/products">Continue Shopping</Link>
        </Button>
        <WhatsAppButton />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-serif font-bold text-primary">Your Cart ({cartItems.length})</h1>
        <button
          onClick={handleClear}
          className="text-sm text-destructive hover:underline flex items-center gap-1"
        >
          <Trash2 className="w-4 h-4" /> Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => {
            const discountedPrice = calculateDiscountedPrice(item.product.price, item.product.discountPercent);
            return (
              <div key={item.id} className="flex gap-4 bg-card border border-border rounded-xl p-4 shadow-sm">
                <Link href={`/products/${item.productId}`}>
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-24 h-32 object-cover rounded-lg flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.productId}`}>
                    <h3 className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 cursor-pointer">{item.product.name}</h3>
                  </Link>
                  {item.product.categoryName && (
                    <p className="text-sm text-muted-foreground mt-1">{item.product.categoryName}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="font-bold text-primary text-lg">{formatPrice(discountedPrice)}</span>
                    {item.product.discountPercent && (
                      <span className="text-sm text-muted-foreground line-through">{formatPrice(item.product.price)}</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2 border border-border rounded-lg overflow-hidden">
                      <button
                        className="p-2 hover:bg-muted transition-colors"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        className="p-2 hover:bg-muted transition-colors"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="text-destructive hover:text-destructive/80 transition-colors p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm sticky top-4">
            <h2 className="text-xl font-serif font-bold text-foreground mb-6">Order Summary</h2>
            <div className="space-y-3 text-sm mb-6">
              {cartItems.map((item) => {
                const price = calculateDiscountedPrice(item.product.price, item.product.discountPercent);
                return (
                  <div key={item.id} className="flex justify-between text-muted-foreground">
                    <span className="truncate mr-2">{item.product.name} x{item.quantity}</span>
                    <span className="flex-shrink-0">{formatPrice(price * item.quantity)}</span>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-border pt-4 mb-6">
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Inclusive of all taxes</p>
            </div>
            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold py-6 text-base"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </Button>
            <Button asChild variant="outline" className="w-full mt-3 border-primary text-primary">
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
      <WhatsAppButton />
    </div>
  );
}
