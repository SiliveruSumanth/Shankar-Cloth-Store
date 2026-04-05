import { useCreateBanner, useUpdateBanner, useDeleteBanner } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Trash2, Pencil, Plus, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getAuthHeaders } from "@/hooks/use-auth";

const ADMIN_BANNERS_KEY = ["admin", "banners"];

async function fetchAllBanners() {
  const res = await fetch("/api/admin/banners", { headers: getAuthHeaders() });
  if (!res.ok) throw new Error("Failed to fetch banners");
  return res.json();
}

type BannerForm = { title: string; subtitle: string; imageUrl: string; linkUrl: string; active: boolean; sortOrder: string };
const defaultForm: BannerForm = { title: "", subtitle: "", imageUrl: "", linkUrl: "", active: true, sortOrder: "0" };

export default function AdminBanners() {
  const queryClient = useQueryClient();
  const { data: banners, isLoading } = useQuery({ queryKey: ADMIN_BANNERS_KEY, queryFn: fetchAllBanners });
  const createBanner = useCreateBanner();
  const updateBanner = useUpdateBanner();
  const deleteBanner = useDeleteBanner();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<BannerForm>(defaultForm);

  const openCreate = () => { setEditingId(null); setForm(defaultForm); setDialogOpen(true); };
  const openEdit = (b: any) => {
    setEditingId(b.id);
    setForm({ title: b.title, subtitle: b.subtitle ?? "", imageUrl: b.imageUrl, linkUrl: b.linkUrl ?? "", active: b.active, sortOrder: String(b.sortOrder) });
    setDialogOpen(true);
  };

  const handleSave = () => {
    const data = {
      title: form.title, subtitle: form.subtitle || null, imageUrl: form.imageUrl,
      linkUrl: form.linkUrl || null, active: form.active, sortOrder: parseInt(form.sortOrder, 10) || 0,
    };
    if (editingId) {
      updateBanner.mutate(
        { id: editingId, data },
        { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ADMIN_BANNERS_KEY }); setDialogOpen(false); } }
      );
    } else {
      createBanner.mutate(
        { data },
        { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ADMIN_BANNERS_KEY }); setDialogOpen(false); } }
      );
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this banner?")) return;
    deleteBanner.mutate({ id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: ADMIN_BANNERS_KEY }) });
  };

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin">
          <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4 mr-1" /> Back</Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-serif font-bold text-primary">Banners</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage homepage banners</p>
        </div>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> Add Banner
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map(i => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners?.map(banner => (
            <div key={banner.id} className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
              <div className="aspect-video relative overflow-hidden">
                <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/30 flex items-end p-4">
                  <div>
                    <h3 className="font-bold text-white text-lg">{banner.title}</h3>
                    {banner.subtitle && <p className="text-white/80 text-sm">{banner.subtitle}</p>}
                  </div>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${banner.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {banner.active ? "Active" : "Inactive"}
                  </span>
                  <span className="text-xs text-muted-foreground ml-2">Order: {banner.sortOrder}</span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(banner)}><Pencil className="w-4 h-4" /></Button>
                  <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleDelete(banner.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {(!banners || banners.length === 0) && (
            <div className="col-span-2 text-center py-16 text-muted-foreground">No banners yet.</div>
          )}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif">{editingId ? "Edit Banner" : "Add Banner"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Title *</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="mt-1.5" />
            </div>
            <div>
              <Label>Subtitle</Label>
              <Input value={form.subtitle} onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))} className="mt-1.5" />
            </div>
            <div>
              <Label>Image URL *</Label>
              <Input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} className="mt-1.5" placeholder="https://..." />
            </div>
            <div>
              <Label>Link URL</Label>
              <Input value={form.linkUrl} onChange={e => setForm(f => ({ ...f, linkUrl: e.target.value }))} className="mt-1.5" placeholder="/products" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Sort Order</Label>
                <Input type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: e.target.value }))} className="mt-1.5" />
              </div>
              <div className="flex items-end pb-0.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} className="rounded" />
                  <span className="text-sm font-medium">Active</span>
                </label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} className="bg-primary text-primary-foreground" disabled={createBanner.isPending || updateBanner.isPending}>
              {editingId ? "Save" : "Add Banner"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
