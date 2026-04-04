import { useGetCart, useCreateOrder, useClearCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";
import { formatPrice, calculateDiscountedPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingBag, CheckCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { WhatsAppButton } from "@/components/whatsapp-button";

export default function Checkout() {
  const sessionId = useSession();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  const { data: cartItems, isLoading } = useGetCart(
    { query: { enabled: !!sessionId, queryKey: getGetCartQueryKey() } }
  );

  const createOrder = useCreateOrder();
  const clearCart = useClearCart();

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    address: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const subtotal = cartItems?.reduce((sum, item) => {
    const price = calculateDiscountedPrice(item.product.price, item.product.discountPercent);
    return sum + price * item.quantity;
  }, 0) ?? 0;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.customerName.trim()) errs.customerName = "Name is required";
    if (!form.customerPhone.trim()) errs.customerPhone = "Phone number is required";
    if (!form.address.trim()) errs.address = "Delivery address is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !cartItems?.length) return;

    const orderItems = cartItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      price: calculateDiscountedPrice(item.product.price, item.product.discountPercent),
    }));

    createOrder.mutate(
      {
        data: {
          customerName: form.customerName,
          customerPhone: form.customerPhone,
          customerEmail: form.customerEmail || null,
          address: form.address,
          sessionId,
          items: orderItems,
        },
      },
      {
        onSuccess: (order) => {
          clearCart.mutate(undefined, {
            onSettled: () => {
              queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
              navigate(`/orders/${order.id}`);
            },
          });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-serif font-bold text-primary mb-8">Checkout</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!cartItems?.length) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-20 h-20 text-muted-foreground mx-auto mb-6" />
        <h2 className="text-2xl font-serif font-bold mb-3">Your cart is empty</h2>
        <Button asChild className="bg-primary text-primary-foreground">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      <h1 className="text-3xl font-serif font-bold text-primary mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-serif font-bold mb-6 text-foreground">Delivery Details</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="customerName" className="font-medium">Full Name *</Label>
                <Input
                  id="customerName"
                  value={form.customerName}
                  onChange={e => setForm(f => ({ ...f, customerName: e.target.value }))}
                  placeholder="Your full name"
                  className="mt-1.5"
                />
                {errors.customerName && <p className="text-destructive text-sm mt-1">{errors.customerName}</p>}
              </div>
              <div>
                <Label htmlFor="customerPhone" className="font-medium">Phone Number *</Label>
                <Input
                  id="customerPhone"
                  value={form.customerPhone}
                  onChange={e => setForm(f => ({ ...f, customerPhone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="mt-1.5"
                />
                {errors.customerPhone && <p className="text-destructive text-sm mt-1">{errors.customerPhone}</p>}
              </div>
              <div>
                <Label htmlFor="customerEmail" className="font-medium">Email (Optional)</Label>
                <Input
                  id="customerEmail"
                  type="email"
                  value={form.customerEmail}
                  onChange={e => setForm(f => ({ ...f, customerEmail: e.target.value }))}
                  placeholder="your@email.com"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="address" className="font-medium">Delivery Address *</Label>
                <Textarea
                  id="address"
                  value={form.address}
                  onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                  placeholder="House no., Street, Area, City, Pincode"
                  rows={3}
                  className="mt-1.5"
                />
                {errors.address && <p className="text-destructive text-sm mt-1">{errors.address}</p>}
              </div>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold py-6 text-base"
            disabled={createOrder.isPending}
          >
            {createOrder.isPending ? "Placing Order..." : `Place Order — ${formatPrice(subtotal)}`}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Payment collected at delivery. We'll contact you to confirm.
          </p>
        </form>

        <div className="bg-card border border-border rounded-xl p-6 shadow-sm h-fit sticky top-4">
          <h2 className="text-xl font-serif font-bold mb-6 text-foreground">Order Summary</h2>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {cartItems.map(item => {
              const price = calculateDiscountedPrice(item.product.price, item.product.discountPercent);
              return (
                <div key={item.id} className="flex gap-3">
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-14 h-18 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm line-clamp-1">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    <p className="text-sm font-bold text-primary mt-1">{formatPrice(price * item.quantity)}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="border-t border-border mt-4 pt-4">
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">{formatPrice(subtotal)}</span>
            </div>
          </div>
        </div>
      </div>
      <WhatsAppButton />
    </div>
  );
}
