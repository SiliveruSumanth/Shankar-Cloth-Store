import { useListProducts, useDeleteProduct, useCreateProduct, useUpdateProduct, useListCategories, getListProductsQueryKey } from "@workspace/api-client-react";
import { formatPrice, calculateDiscountedPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Pencil, Plus, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

type ProductForm = {
  name: string;
  description: string;
  price: string;
  discountPercent: string;
  categoryId: string;
  imageUrl: string;
  stock: string;
  featured: boolean;
};

const defaultForm: ProductForm = {
  name: "", description: "", price: "", discountPercent: "", categoryId: "",
  imageUrl: "", stock: "10", featured: false,
};

export default function AdminProducts() {
  const queryClient = useQueryClient();
  const { data: products, isLoading } = useListProducts({}, { query: { queryKey: getListProductsQueryKey({}) } });
  const { data: categories } = useListCategories();
  const deleteProduct = useDeleteProduct();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductForm>(defaultForm);

  const openCreate = () => { setEditingId(null); setForm(defaultForm); setDialogOpen(true); };
  const openEdit = (p: any) => {
    setEditingId(p.id);
    setForm({
      name: p.name, description: p.description,
      price: String(p.price), discountPercent: p.discountPercent ? String(p.discountPercent) : "",
      categoryId: String(p.categoryId), imageUrl: p.imageUrl, stock: String(p.stock), featured: p.featured,
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    const data = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      discountPercent: form.discountPercent ? parseInt(form.discountPercent, 10) : null,
      categoryId: parseInt(form.categoryId, 10),
      imageUrl: form.imageUrl,
      stock: parseInt(form.stock, 10),
      featured: form.featured,
      images: [],
    };

    if (editingId) {
      updateProduct.mutate(
        { id: editingId, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({}) });
            setDialogOpen(false);
          },
        }
      );
    } else {
      createProduct.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({}) });
            setDialogOpen(false);
          },
        }
      );
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this product?")) return;
    deleteProduct.mutate(
      { id },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({}) }) }
    );
  };

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin">
          <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4 mr-1" /> Back</Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-serif font-bold text-primary">Products</h1>
          <p className="text-muted-foreground text-sm mt-1">{products?.length ?? 0} total products</p>
        </div>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> Add Product
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-20 rounded-lg" />)}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Product</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Category</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Price</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Discount</th>
                  <th className="text-left px-5 py-3 font-medium text-muted-foreground">Stock</th>
                  <th className="text-right px-5 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products?.map(p => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img src={p.imageUrl} alt={p.name} className="w-10 h-12 object-cover rounded-md flex-shrink-0" />
                        <div>
                          <p className="font-medium text-foreground line-clamp-1">{p.name}</p>
                          {p.featured && <span className="text-xs text-secondary font-bold">Featured</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">{p.categoryName ?? "—"}</td>
                    <td className="px-5 py-3.5 font-medium text-primary">{formatPrice(p.price)}</td>
                    <td className="px-5 py-3.5">
                      {p.discountPercent ? (
                        <span className="text-destructive font-bold">{p.discountPercent}% OFF</span>
                      ) : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={p.stock > 0 ? "text-green-600" : "text-destructive"}>{p.stock}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(p)}><Pencil className="w-4 h-4" /></Button>
                        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleDelete(p.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(!products || products.length === 0) && (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-muted-foreground">No products yet. Add your first product.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif">{editingId ? "Edit Product" : "Add New Product"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Product Name *</Label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1.5" />
            </div>
            <div>
              <Label>Description *</Label>
              <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="mt-1.5" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Price (INR) *</Label>
                <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="mt-1.5" />
              </div>
              <div>
                <Label>Discount %</Label>
                <Input type="number" value={form.discountPercent} onChange={e => setForm(f => ({ ...f, discountPercent: e.target.value }))} placeholder="0" className="mt-1.5" />
              </div>
            </div>
            <div>
              <Label>Category *</Label>
              <Select value={form.categoryId} onValueChange={val => setForm(f => ({ ...f, categoryId: val }))}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map(c => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Image URL *</Label>
              <Input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} className="mt-1.5" placeholder="https://..." />
            </div>
            <div>
              <Label>Stock *</Label>
              <Input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} className="mt-1.5" />
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="featured" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="rounded" />
              <Label htmlFor="featured">Mark as Featured</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} className="bg-primary text-primary-foreground" disabled={createProduct.isPending || updateProduct.isPending}>
              {editingId ? "Save Changes" : "Add Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
