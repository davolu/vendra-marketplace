"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Package, ImageIcon } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createProductAction, updateProductAction, deleteProductAction } from "@/app/seller/actions";
import { formatCurrency } from "@/lib/utils";
import type { Category, ProductView } from "@/lib/types";

interface FormState {
  title: string;
  description: string;
  price: string;
  stock: string;
  categoryId: string;
  image: string;
  status: "ACTIVE" | "DRAFT";
}

const empty = (categoryId: string): FormState => ({
  title: "", description: "", price: "", stock: "", categoryId, image: "", status: "ACTIVE",
});

export function ProductManager({
  products,
  categories,
}: {
  products: ProductView[];
  categories: Category[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(empty(categories[0]?.id ?? ""));
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function openCreate() {
    setEditingId(null);
    setForm(empty(categories[0]?.id ?? ""));
    setOpen(true);
  }
  function openEdit(p: ProductView) {
    setEditingId(p.id);
    setForm({
      title: p.title, description: p.description, price: String(p.price), stock: String(p.stock),
      categoryId: p.categoryId, image: p.image, status: p.status,
    });
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    const payload = {
      title: form.title,
      description: form.description,
      price: form.price,
      stock: form.stock,
      categoryId: form.categoryId,
      image: form.image,
      status: form.status,
    };
    const res = editingId
      ? await updateProductAction(editingId, payload)
      : await createProductAction(payload);
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(editingId ? "Product updated" : "Product added");
    setOpen(false);
    router.refresh();
  }

  async function remove(id: string) {
    setDeletingId(id);
    const res = await deleteProductAction(id);
    setDeletingId(null);
    if (res.ok) {
      toast.success("Product removed");
      router.refresh();
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">{products.length} product{products.length === 1 ? "" : "s"} in your store.</p>
        </div>
        <Button onClick={openCreate} className="gap-2"><Plus className="h-4 w-4" /> Add product</Button>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border bg-card py-20 text-center shadow-card">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-muted">
            <Package className="h-7 w-7 text-muted-foreground" />
          </div>
          <h2 className="mt-4 text-lg font-semibold">No products yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Add your first product to start selling.</p>
          <Button onClick={openCreate} className="mt-5 gap-2"><Plus className="h-4 w-4" /> Add product</Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-card">
          <table className="w-full text-sm">
            <thead className="border-b bg-secondary/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="hidden px-5 py-3 font-medium sm:table-cell">Category</th>
                <th className="px-5 py-3 text-right font-medium">Price</th>
                <th className="px-5 py-3 text-right font-medium">Stock</th>
                <th className="px-5 py-3 text-center font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-muted/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md border">
                        <SmartImage src={p.image} alt={p.title} label={p.title} className="h-full w-full" />
                      </div>
                      <span className="line-clamp-1 max-w-[14rem] font-medium">{p.title}</span>
                    </div>
                  </td>
                  <td className="hidden px-5 py-3 text-muted-foreground sm:table-cell">{p.category.name}</td>
                  <td className="px-5 py-3 text-right font-semibold">{formatCurrency(p.price)}</td>
                  <td className="px-5 py-3 text-right">
                    <span className={p.stock <= 10 ? "font-semibold text-amber-600" : ""}>{p.stock}</span>
                  </td>
                  <td className="px-5 py-3 text-center">
                    <Badge variant={p.status === "ACTIVE" ? "success" : "muted"}>{p.status === "ACTIVE" ? "Active" : "Draft"}</Badge>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="iconSm" onClick={() => openEdit(p)} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="iconSm" onClick={() => remove(p.id)} disabled={deletingId === p.id} aria-label="Delete" className="text-muted-foreground hover:text-destructive">
                        {deletingId === p.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit product" : "Add product"}</DialogTitle>
            <DialogDescription>{editingId ? "Update your listing details." : "List a new product in your store."}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="p-title">Title</Label>
              <Input id="p-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Aurora Wireless Headphones" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-price">Price (USD)</Label>
              <Input id="p-price" inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="129.00" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="p-stock">Stock</Label>
              <Input id="p-stock" inputMode="numeric" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="50" />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as "ACTIVE" | "DRAFT" })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="p-image" className="flex items-center gap-1.5"><ImageIcon className="h-3.5 w-3.5" /> Image URL</Label>
              <Input id="p-image" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://images.unsplash.com/…" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="p-desc">Description</Label>
              <Textarea id="p-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What makes this product great?" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="gap-2">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? "Save changes" : "Add product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
