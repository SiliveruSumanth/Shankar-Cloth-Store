import { Switch, Route, Router as WouterRouter, Link } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/layout/navbar";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Products from "@/pages/products";
import ProductDetail from "@/pages/product-detail";
import Category from "@/pages/category";
import Cart from "@/pages/cart";
import Wishlist from "@/pages/wishlist";
import Checkout from "@/pages/checkout";
import OrderConfirmation from "@/pages/order-confirmation";
import Login from "@/pages/login";
import Register from 
  "@/pages/register";
import Account from "@/pages/account";
import ForgotPassword from "@/pages/forgot-password";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminProducts from "@/pages/admin/products";
import AdminOrders from "@/pages/admin/orders";
import AdminCategories from "@/pages/admin/categories";
import AdminBanners from "@/pages/admin/banners";

const queryClient = new QueryClient();

function Router() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/products" component={Products} />
          <Route path="/products/:id" component={ProductDetail} />
          <Route path="/category/:slug" component={Category} />
          <Route path="/cart" component={Cart} />
          <Route path="/wishlist" component={Wishlist} />
          <Route path="/checkout" component={Checkout} />
          <Route path="/orders/:id" component={OrderConfirmation} />
          <Route path="/login" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/forgot-password" component={ForgotPassword} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/products" component={AdminProducts} />
          <Route path="/admin/orders" component={AdminOrders} />
          <Route path="/admin/categories" component={AdminCategories} />
          <Route path="/admin/banners" component={AdminBanners} />
          
          <Route path="/account" component={Account} /><Route component={NotFound} />
        </Switch>
      </main>

      <footer className="bg-primary text-primary-foreground py-12 mt-auto">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-serif text-2xl font-bold mb-4">Sri Shankar</h3>
            <p className="text-primary-foreground/80 text-sm leading-relaxed max-w-xs">
              Your trusted neighborhood traditional clothing store. Bringing you the finest Indian festive wear, casuals, and readymades for the whole family.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-lg text-secondary">Quick Links</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li><Link href="/products" className="hover:text-secondary transition-colors">All Products</Link></li>
              <li><Link href="/category/men" className="hover:text-secondary transition-colors">Men's Wear</Link></li>
              <li><Link href="/category/women" className="hover:text-secondary transition-colors">Women's Wear</Link></li>
              <li><Link href="/category/kids" className="hover:text-secondary transition-colors">Kids' Collection</Link></li>
              <li><Link href="/cart" className="hover:text-secondary transition-colors">My Cart</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-lg text-secondary">Contact Us</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li>123 Bazaar Street, Main Market</li>
              <li>City, State, 123456</li>
              <li className="pt-2">
                <a href="tel:+919876543210" className="hover:text-secondary font-medium transition-colors">
                  Call: +91 98765 43210
                </a>
              </li>
              <li>
                <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="hover:text-secondary font-medium transition-colors">
                  WhatsApp: +91 98765 43210
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-8 pt-8 border-t border-primary-foreground/20 text-center text-sm text-primary-foreground/60">
          © {new Date().getFullYear()} Sri Shankar Cloth & Readymades. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
