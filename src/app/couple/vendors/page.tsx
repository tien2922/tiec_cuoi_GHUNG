"use client";

import { useState, useEffect, useTransition } from "react";
import { Building2, Plus, Pencil, Trash2, Loader2, Phone, Mail, MapPin, DollarSign } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { getVendors, createVendor, updateVendor, deleteVendor } from "@/app/actions/vendors";

const categoryLabels: Record<string, string> = {
  venue: "Địa điểm", catering: "Tiệc", photography: "Chụp ảnh", decoration: "Trang trí",
  attire: "Trang phục", makeup: "Trang điểm", music: "Âm nhạc", transport: "Vận chuyển", other: "Khác",
};

const categoryColors: Record<string, string> = {
  venue: "bg-blue-50 text-blue-600", catering: "bg-orange-50 text-orange-600", photography: "bg-purple-50 text-purple-600",
  decoration: "bg-pink-50 text-pink-600", attire: "bg-indigo-50 text-indigo-600", makeup: "bg-rose-50 text-rose-600",
  music: "bg-teal-50 text-teal-600", transport: "bg-cyan-50 text-cyan-600", other: "bg-gray-50 text-gray-600",
};

interface Vendor {
  id: string; name: string; category: string; contact_person: string | null;
  phone: string | null; email: string | null; address: string | null;
  contract_amount: number; notes: string | null;
}

export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editVendor, setEditVendor] = useState<Vendor | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const load = async () => { setVendors(await getVendors() as Vendor[]); setLoading(false); };
  useEffect(() => { load(); }, []);

  const totalContract = vendors.reduce((s, v) => s + Number(v.contract_amount), 0);
  const fmt = (n: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

  const handleSubmit = async (fd: FormData) => {
    startTransition(async () => {
      editVendor ? await updateVendor(editVendor.id, fd) : await createVendor(fd);
      setShowForm(false); setEditVendor(null); await load();
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa đối tác này?")) return;
    startTransition(async () => { await deleteVendor(id); await load(); });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">Đối tác</h1>
          <p className="mt-1 text-muted-foreground">{vendors.length} đối tác · Tổng HĐ: {fmt(totalContract)}</p>
        </div>
        <button onClick={() => { setEditVendor(null); setShowForm(true); }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all">
          <Plus className="w-4 h-4" /> Thêm đối tác
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : vendors.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold text-lg">Chưa có đối tác nào</h3>
          <p className="text-sm text-muted-foreground mt-1">Thêm nhà hàng, studio, thợ trang điểm...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors.map((v) => (
            <div key={v.id} className="rounded-2xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-lg transition-all duration-300">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium mb-2 ${categoryColors[v.category] || categoryColors.other}`}>{categoryLabels[v.category] || v.category}</span>
                  <h3 className="font-semibold text-lg">{v.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEditVendor(v); setShowForm(true); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(v.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="space-y-1.5 text-sm text-muted-foreground">
                {v.contact_person && <p>👤 {v.contact_person}</p>}
                {v.phone && <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{v.phone}</p>}
                {v.email && <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />{v.email}</p>}
                {v.address && <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{v.address}</p>}
              </div>
              {Number(v.contract_amount) > 0 && (
                <div className="mt-3 pt-3 border-t border-border flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-primary">{fmt(Number(v.contract_amount))}</span>
                </div>
              )}
              {v.notes && <p className="mt-2 text-xs text-muted-foreground italic">{v.notes}</p>}
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditVendor(null); }} title={editVendor ? "Chỉnh sửa đối tác" : "Thêm đối tác"}>
        <form action={handleSubmit} className="space-y-4 max-h-[60vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5 col-span-2"><label className="block text-sm font-medium">Tên đối tác *</label><input name="name" required defaultValue={editVendor?.name} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
            <div className="space-y-1.5"><label className="block text-sm font-medium">Loại</label><select name="category" defaultValue={editVendor?.category || "other"} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors">{Object.entries(categoryLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div className="space-y-1.5"><label className="block text-sm font-medium">Người liên hệ</label><input name="contactPerson" defaultValue={editVendor?.contact_person || ""} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
            <div className="space-y-1.5"><label className="block text-sm font-medium">SĐT</label><input name="phone" defaultValue={editVendor?.phone || ""} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
            <div className="space-y-1.5"><label className="block text-sm font-medium">Email</label><input name="email" type="email" defaultValue={editVendor?.email || ""} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
            <div className="space-y-1.5 col-span-2"><label className="block text-sm font-medium">Địa chỉ</label><input name="address" defaultValue={editVendor?.address || ""} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
            <div className="space-y-1.5 col-span-2"><label className="block text-sm font-medium">Giá trị HĐ (VND)</label><input name="contractAmount" type="number" defaultValue={editVendor?.contract_amount || 0} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          </div>
          <div className="space-y-1.5"><label className="block text-sm font-medium">Ghi chú</label><textarea name="notes" rows={2} defaultValue={editVendor?.notes || ""} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          <input type="hidden" name="weddingId" value="" />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setShowForm(false); setEditVendor(null); }} className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-muted transition-colors">Hủy</button>
            <button type="submit" disabled={isPending} className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold shadow-md disabled:opacity-60 transition-all">{isPending ? "Đang lưu..." : editVendor ? "Cập nhật" : "Thêm"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
