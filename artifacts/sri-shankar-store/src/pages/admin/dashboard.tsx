import { useGetAdminDashboard, getGetAdminDashboardQueryKey } from "@workspace/api-client-react";
import { formatPrice } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Package, ShoppingBag, IndianRupee, Clock, ChevronRight } from "lucide-react";

export default function AdminDashboard() {
  const { data, isLoading } = useGetAdminDashboard({ query: { queryKey: getGetAdminDashboardQueryKey() } });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-serif font-bold text-primary mb-8">Admin Dashboard</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const stats = [
    { label: "Total Products", value: data?.totalProducts ?? 0, icon: Package, color: "bg-blue-50 text-blue-600 border-blue-100" },
    { label: "Total Orders", value: data?.totalOrders ?? 0, icon: ShoppingBag, color: "bg-primary/10 text-primary border-primary/20" },
    { label: "Total Revenue", value: formatPrice(data?.totalRevenue ?? 0), icon: IndianRupee, color: "bg-green-50 text-green-600 border-green-100" },
    { label: "Pending Orders", value: data?.pendingOrders ?? 0, icon: Clock, color: "bg-secondary/20 text-amber-700 border-secondary/30" },
  ];

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your store</p>
        </div>
        <div className="flex gap-3">
          <Button asChild className="bg-primary text-primary-foreground">
            <Link href="/admin/products">Manage Products</Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className={`bg-card border rounded-xl p-5 shadow-sm ${color.split(' ')[2]}`}>
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-sm text-muted-foreground mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h2 className="font-serif font-bold text-lg text-foreground">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            {data?.recentOrders && data.recentOrders.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">Order #</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">Customer</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">Amount</th>
                    <th className="text-left px-5 py-3 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentOrders.map(order => (
                    <tr key={order.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-5 py-3.5 font-medium">#{order.id}</td>
                      <td className="px-5 py-3.5">{order.customerName}</td>
                      <td className="px-5 py-3.5 font-medium text-primary">{formatPrice(order.totalAmount)}</td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          order.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="p-8 text-center text-muted-foreground">No orders yet.</p>
            )}
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <h2 className="font-serif font-bold text-lg text-foreground">Categories</h2>
            <Link href="/admin/categories" className="text-sm text-primary hover:underline flex items-center gap-1">
              Manage <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="p-5 space-y-3">
            {data?.topCategories.map(cat => (
              <div key={cat.categoryName} className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{cat.categoryName}</span>
                <span className="text-sm text-muted-foreground">{cat.count} products</span>
              </div>
            ))}
            {(!data?.topCategories || data.topCategories.length === 0) && (
              <p className="text-center text-muted-foreground text-sm py-4">No categories yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/admin/products">
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:border-primary hover:shadow-md transition-all cursor-pointer group">
            <Package className="w-8 h-8 text-primary mb-3" />
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">Products</h3>
            <p className="text-sm text-muted-foreground mt-1">Add, edit, delete products and discounts</p>
          </div>
        </Link>
        <Link href="/admin/orders">
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:border-primary hover:shadow-md transition-all cursor-pointer group">
            <ShoppingBag className="w-8 h-8 text-primary mb-3" />
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">Orders</h3>
            <p className="text-sm text-muted-foreground mt-1">View and manage customer orders</p>
          </div>
        </Link>
        <Link href="/admin/banners">
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:border-primary hover:shadow-md transition-all cursor-pointer group">
            <Package className="w-8 h-8 text-primary mb-3" />
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">Banners</h3>
            <p className="text-sm text-muted-foreground mt-1">Manage homepage banners and promotions</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
