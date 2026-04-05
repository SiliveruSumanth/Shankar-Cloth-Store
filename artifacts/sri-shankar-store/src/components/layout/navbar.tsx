import { Link, useLocation } from "wouter";
import { ShoppingBag, Heart, User, Search, Menu, X, Phone, MessageCircle, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetCart, useGetWishlist, useGetMe } from "@workspace/api-client-react";
import { useSession } from "@/hooks/use-session";
import { useAuthToken } from "@/hooks/use-auth";
import { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";

interface Subcategory { id: number; name: string; slug: string; productCount: number; }
interface CategoryTree { id: number; name: string; slug: string; imageUrl: string | null; subcategories: Subcategory[]; }

async function fetchCategoryTree(): Promise<CategoryTree[]> {
  const res = await fetch("/api/categories/tree");
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}

function NavDropdown({ category }: { category: CategoryTree }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (category.subcategories.length === 0) {
    return (
      <Link href={`/category/${category.slug}`} className="hover:text-secondary transition-colors">
        {category.name}
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        className="flex items-center gap-1 hover:text-secondary transition-colors font-medium text-sm"
        onClick={() => setLocation(`/category/${category.slug}`)}
      >
        {category.name}
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-56 bg-card border border-border rounded-xl shadow-xl overflow-hidden z-50">
          {/* Header link to full category */}
          <Link
            href={`/category/${category.slug}`}
            className="block px-4 py-3 bg-primary/5 text-primary font-semibold text-sm border-b border-border hover:bg-primary/10 transition-colors"
            onClick={() => setOpen(false)}
          >
            All {category.name}'s Wear
          </Link>
          <div className="py-1 max-h-80 overflow-y-auto">
            {category.subcategories.map(sub => (
              <Link
                key={sub.id}
                href={`/category/${sub.slug}`}
                className="flex items-center justify-between px-4 py-2.5 text-sm text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => setOpen(false)}
              >
                <span>{sub.name}</span>
                {sub.productCount > 0 && (
                  <span className="text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5">{sub.productCount}</span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const [location, setLocation] = useLocation();
  const sessionId = useSession();
  const { token } = useAuthToken();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedMobile, setExpandedMobile] = useState<string | null>(null);

  const { data: cart } = useGetCart({ query: { enabled: !!sessionId } });
  const { data: wishlist } = useGetWishlist({ query: { enabled: !!sessionId } });
  const { data: user } = useGetMe({ query: { enabled: !!token } });
  const { data: categoryTree = [] } = useQuery({ queryKey: ["category-tree"], queryFn: fetchCategoryTree, staleTime: 5 * 60 * 1000 });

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
    setExpandedMobile(null);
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

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 font-medium text-sm">
            <Link href="/" className="hover:text-secondary transition-colors">Home</Link>
            <Link href="/products" className="hover:text-secondary transition-colors">All Collections</Link>
            {categoryTree.map(cat => (
              <NavDropdown key={cat.id} category={cat} />
            ))}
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
                <Link href={user.role === 'admin' ? '/admin' : '/account'} className="flex items-center gap-2 hover:text-secondary transition-colors">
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
        <div className="md:hidden bg-primary border-t border-primary-foreground/10 absolute top-16 left-0 right-0 shadow-lg flex flex-col z-40 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="p-4">
            <form onSubmit={handleSearch} className="relative w-full mb-4">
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

            <nav className="flex flex-col font-medium text-base">
              <Link href="/" className="py-3 border-b border-primary-foreground/10">Home</Link>
              <Link href="/products" className="py-3 border-b border-primary-foreground/10">All Collections</Link>

              {categoryTree.map(cat => (
                <div key={cat.id} className="border-b border-primary-foreground/10">
                  <div className="flex items-center justify-between">
                    <Link href={`/category/${cat.slug}`} className="py-3 flex-1">
                      {cat.name}'s Wear
                    </Link>
                    {cat.subcategories.length > 0 && (
                      <button
                        className="p-3 text-primary-foreground/70"
                        onClick={() => setExpandedMobile(expandedMobile === cat.slug ? null : cat.slug)}
                      >
                        <ChevronDown className={`w-4 h-4 transition-transform ${expandedMobile === cat.slug ? "rotate-180" : ""}`} />
                      </button>
                    )}
                  </div>
                  {expandedMobile === cat.slug && cat.subcategories.length > 0 && (
                    <div className="bg-primary/30 pb-2">
                      {cat.subcategories.map(sub => (
                        <Link
                          key={sub.id}
                          href={`/category/${sub.slug}`}
                          className="flex items-center justify-between pl-6 pr-4 py-2.5 text-sm text-primary-foreground/80 hover:text-primary-foreground"
                        >
                          <span>↳ {sub.name}</span>
                          {sub.productCount > 0 && <span className="text-xs opacity-60">{sub.productCount}</span>}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {user ? (
                <Link href={user.role === 'admin' ? '/admin' : '/account'} className="py-3 border-b border-primary-foreground/10 flex items-center gap-2">
                  <User className="h-5 w-5" /> My Account
                </Link>
              ) : (
                <Link href="/login" className="py-3 border-b border-primary-foreground/10">Login / Register</Link>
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
        </div>
      )}
    </header>
  );
}
