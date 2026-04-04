import { Link, useLocation } from "wouter";
import { ShoppingBag, Heart, User, Search, Menu, X, Phone, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetCart, useGetWishlist, useGetMe } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";
import { useAuthToken, getAuthHeaders } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const sessionId = useSession();
  const { token } = useAuthToken();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: cart } = useGetCart({ query: { enabled: !!sessionId } });
  const { data: wishlist } = useGetWishlist({ query: { enabled: !!sessionId } });
  const { data: user } = useGetMe({ query: { enabled: !!token } });

  const cartCount = cart?.length || 0;
  const wishlistCount = wishlist?.length || 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/products?search=${encodeURIComponent(searchQuery)}`);
      setIsMobileMenuOpen(false);
    }
  };

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  return (
    <header className="sticky top-0 z-50 w-full bg-primary text-primary-foreground shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="md:hidden text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
            <Link href="/" className="flex flex-col">
              <span className="font-serif text-xl md:text-2xl font-bold leading-none tracking-tight">Sri Shankar</span>
              <span className="text-[10px] md:text-xs font-sans uppercase tracking-widest text-secondary font-semibold">Cloth & Readymades</span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-6 font-medium text-sm">
            <Link href="/" className="hover:text-secondary transition-colors">Home</Link>
            <Link href="/products" className="hover:text-secondary transition-colors">All Collections</Link>
            <Link href="/category/men" className="hover:text-secondary transition-colors">Men</Link>
            <Link href="/category/women" className="hover:text-secondary transition-colors">Women</Link>
            <Link href="/category/kids" className="hover:text-secondary transition-colors">Kids</Link>
          </nav>

          <div className="flex items-center gap-2 md:gap-4">
            <form onSubmit={handleSearch} className="hidden lg:flex relative w-64">
              <input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full bg-primary-foreground/10 px-4 py-2 text-sm text-primary-foreground placeholder:text-primary-foreground/60 focus:bg-primary-foreground focus:text-foreground focus:outline-none transition-all border border-primary-foreground/20"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-foreground/60 hover:text-primary-foreground">
                <Search className="h-4 w-4" />
              </button>
            </form>

            <Link href="/wishlist" className="relative group p-2">
              <Heart className="h-5 w-5 hover:text-secondary transition-colors" />
              {wishlistCount > 0 && (
                <Badge variant="secondary" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 rounded-full text-[10px]">
                  {wishlistCount}
                </Badge>
              )}
            </Link>
            <Link href="/cart" className="relative group p-2">
              <ShoppingBag className="h-5 w-5 hover:text-secondary transition-colors" />
              {cartCount > 0 && (
                <Badge variant="secondary" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 rounded-full text-[10px]">
                  {cartCount}
                </Badge>
              )}
            </Link>
            <div className="hidden sm:block">
              {user ? (
                <Link href={user.role === 'admin' ? '/admin' : '/orders'} className="flex items-center gap-2 hover:text-secondary transition-colors">
                  <User className="h-5 w-5" />
                  <span className="text-sm font-medium">{user.name.split(' ')[0]}</span>
                </Link>
              ) : (
                <Link href="/login" className="hover:text-secondary transition-colors text-sm font-medium p-2">
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-primary border-t border-primary-foreground/10 absolute top-16 left-0 right-0 p-4 shadow-lg flex flex-col gap-4">
          <form onSubmit={handleSearch} className="relative w-full">
            <input
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full bg-primary-foreground/10 px-4 py-3 text-sm text-primary-foreground placeholder:text-primary-foreground/60 focus:bg-primary-foreground focus:text-foreground focus:outline-none transition-all"
            />
            <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-foreground/60 hover:text-primary-foreground">
              <Search className="h-5 w-5" />
            </button>
          </form>
          
          <nav className="flex flex-col gap-3 font-medium text-lg mt-2">
            <Link href="/" className="py-2 border-b border-primary-foreground/10">Home</Link>
            <Link href="/products" className="py-2 border-b border-primary-foreground/10">All Collections</Link>
            <Link href="/category/men" className="py-2 border-b border-primary-foreground/10">Men's Wear</Link>
            <Link href="/category/women" className="py-2 border-b border-primary-foreground/10">Women's Wear</Link>
            <Link href="/category/kids" className="py-2 border-b border-primary-foreground/10">Kids' Wear</Link>
            {user ? (
              <Link href={user.role === 'admin' ? '/admin' : '/orders'} className="py-2 border-b border-primary-foreground/10 flex items-center gap-2">
                <User className="h-5 w-5" /> My Account
              </Link>
            ) : (
              <Link href="/login" className="py-2 border-b border-primary-foreground/10">Login / Register</Link>
            )}
          </nav>

          <div className="flex gap-4 mt-4">
            <a href="tel:+919876543210" className="flex-1 flex items-center justify-center gap-2 bg-primary-foreground text-primary py-2 rounded-md font-bold text-sm">
              <Phone className="h-4 w-4" /> Call Us
            </a>
            <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-2 bg-green-500 text-white py-2 rounded-md font-bold text-sm">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
