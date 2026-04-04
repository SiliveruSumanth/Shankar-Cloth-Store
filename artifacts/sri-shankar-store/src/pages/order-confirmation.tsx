import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Package, Phone } from "lucide-react";
import { Link, useParams } from "wouter";

export default function OrderConfirmation() {
  const { id } = useParams<{ id: string }>();
  const orderId = parseInt(id, 10);

  const { data: order, isLoading } = useGetOrder(
    orderId,
    { query: { enabled: !isNaN(orderId), queryKey: getGetOrderQueryKey(orderId) } }
  );

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <Skeleton className="h-12 w-48 mb-6 rounded-lg mx-auto" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-serif font-bold text-foreground mb-3">Order not found</h2>
        <Button asChild><Link href="/">Go Home</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-3xl font-serif font-bold text-primary mb-2">Order Placed!</h1>
        <p className="text-muted-foreground">Thank you, {order.customerName}. Your order has been received.</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-4 border-b border-border pb-4">
          <div>
            <p className="text-sm text-muted-foreground">Order ID</p>
            <p className="font-bold text-foreground">#{order.id}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Status</p>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full capitalize">
              <Package className="w-3.5 h-3.5" /> {order.status}
            </span>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          {order.items.map(item => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-foreground">{item.productName} <span className="text-muted-foreground">x{item.quantity}</span></span>
              <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-border pt-4">
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span className="text-primary">{formatPrice(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm mb-6">
        <h3 className="font-semibold text-foreground mb-3">Delivery Details</h3>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p><span className="font-medium text-foreground">Name:</span> {order.customerName}</p>
          <p><span className="font-medium text-foreground">Phone:</span> {order.customerPhone}</p>
          {order.customerEmail && <p><span className="font-medium text-foreground">Email:</span> {order.customerEmail}</p>}
          <p><span className="font-medium text-foreground">Address:</span> {order.address}</p>
        </div>
      </div>

      <div className="bg-primary/10 border border-primary/20 rounded-xl p-5 mb-8 flex items-start gap-3">
        <Phone className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-medium text-foreground">We'll call you to confirm</p>
          <p className="text-sm text-muted-foreground mt-1">Our team will contact you at <strong>{order.customerPhone}</strong> within a few hours to confirm your order and arrange delivery.</p>
          <a
            href="https://wa.me/919876543210"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 text-sm font-medium text-green-700 hover:underline"
          >
            WhatsApp us for faster response
          </a>
        </div>
      </div>

      <div className="flex gap-4">
        <Button asChild variant="outline" className="flex-1 border-primary text-primary">
          <Link href="/products">Continue Shopping</Link>
        </Button>
        <Button asChild className="flex-1 bg-primary text-primary-foreground">
          <Link href="/">Go Home</Link>
        </Button>
      </div>
    </div>
  );
}
