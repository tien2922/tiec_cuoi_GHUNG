"use client";

import { useState, useEffect, useTransition } from "react";
import { DollarSign, Plus, Pencil, Trash2, Loader2, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { getBudgetItems, createBudgetItem, updateBudgetItem, deleteBudgetItem } from "@/app/actions/budget";

const categoryLabels: Record<string, string> = {
  venue: "Địa điểm", catering: "Tiệc", photography: "Chụp ảnh", decoration: "Trang trí",
  attire: "Trang phục", music: "Âm nhạc", transport: "Vận chuyển", gifts: "Quà tặng", other: "Khác",
};

interface BudgetItem {
  id: string; category: string; item_name: string; estimated_cost: number;
  actual_cost: number; paid: boolean; due_date: string | null; notes: string | null;
}

export default function BudgetPage() {
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<BudgetItem | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const load = async () => { setItems(await getBudgetItems() as BudgetItem[]); setLoading(false); };
  useEffect(() => { load(); }, []);

  const totalEstimated = items.reduce((s, i) => s + Number(i.estimated_cost), 0);
  const totalActual = items.reduce((s, i) => s + Number(i.actual_cost), 0);
  const totalPaid = items.filter(i => i.paid).length;
  const overdue = items.filter(i => !i.paid && i.due_date && new Date(i.due_date) < new Date()).length;
  const diff = totalEstimated - totalActual;
  const pct = totalEstimated > 0 ? Math.min((totalActual / totalEstimated) * 100, 100) : 0;

  const fmt = (n: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(n);

  const handleSubmit = async (fd: FormData) => {
    startTransition(async () => {
      editItem ? await updateBudgetItem(editItem.id, fd) : await createBudgetItem(fd);
      setShowForm(false); setEditItem(null); await load();
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa khoản chi này?")) return;
    startTransition(async () => { await deleteBudgetItem(id); await load(); });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">Ngân sách</h1>
          <p className="mt-1 text-muted-foreground">Theo dõi chi phí dự kiến và thực tế.</p>
        </div>
        <button onClick={() => { setEditItem(null); setShowForm(true); }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all">
          <Plus className="w-4 h-4" /> Thêm khoản chi
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Dự kiến", value: fmt(totalEstimated), icon: TrendingUp, color: "text-blue-600 bg-blue-50" },
          { label: "Thực tế", value: fmt(totalActual), icon: TrendingDown, color: diff >= 0 ? "text-emerald-600 bg-emerald-50" : "text-red-600 bg-red-50" },
          { label: "Đã thanh toán", value: `${totalPaid}/${items.length}`, icon: DollarSign, color: "text-primary bg-primary/10" },
          { label: "Quá hạn", value: overdue.toString(), icon: AlertCircle, color: overdue > 0 ? "text-red-600 bg-red-50" : "text-emerald-600 bg-emerald-50" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${color}`}><Icon className="w-5 h-5" /></div>
            </div>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Progress */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">Tổng chi tiêu</span>
          <span className={diff >= 0 ? "text-emerald-600 font-medium" : "text-red-600 font-medium"}>
            {diff >= 0 ? `Dưới ngân sách ${fmt(diff)}` : `Vượt ngân sách ${fmt(-diff)}`}
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-muted overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-500 ${pct > 100 ? "bg-red-500" : pct > 80 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(pct, 100)}%` }} />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <DollarSign className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold text-lg">Chưa có khoản chi nào</h3>
          <p className="text-sm text-muted-foreground mt-1">Thêm khoản chi đầu tiên để bắt đầu theo dõi.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Hạng mục</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Loại</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Dự kiến</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Thực tế</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Chênh lệch</th>
                <th className="px-4 py-3 text-center font-medium text-muted-foreground">Trạng thái</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Thao tác</th>
              </tr></thead>
              <tbody>
                {items.map((item) => {
                  const d = Number(item.estimated_cost) - Number(item.actual_cost);
                  return (
                    <tr key={item.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">{item.item_name}</td>
                      <td className="px-4 py-3"><span className="px-2.5 py-1 rounded-full bg-muted text-xs font-medium">{categoryLabels[item.category] || item.category}</span></td>
                      <td className="px-4 py-3 text-right">{fmt(Number(item.estimated_cost))}</td>
                      <td className="px-4 py-3 text-right">{fmt(Number(item.actual_cost))}</td>
                      <td className={`px-4 py-3 text-right font-medium ${d >= 0 ? "text-emerald-600" : "text-red-600"}`}>{d >= 0 ? `-${fmt(d)}` : `+${fmt(-d)}`}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${item.paid ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
                          {item.paid ? "Đã TT" : "Chưa TT"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => { setEditItem(item); setShowForm(true); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditItem(null); }} title={editItem ? "Chỉnh sửa khoản chi" : "Thêm khoản chi"}>
        <form action={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5 col-span-2"><label className="block text-sm font-medium">Hạng mục *</label><input name="itemName" required defaultValue={editItem?.item_name} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
            <div className="space-y-1.5"><label className="block text-sm font-medium">Loại</label><select name="category" defaultValue={editItem?.category || "other"} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors">{Object.entries(categoryLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div className="space-y-1.5"><label className="block text-sm font-medium">Ngày hạn</label><input name="dueDate" type="date" defaultValue={editItem?.due_date || ""} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
            <div className="space-y-1.5"><label className="block text-sm font-medium">Dự kiến (VND)</label><input name="estimatedCost" type="number" defaultValue={editItem?.estimated_cost || 0} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
            <div className="space-y-1.5"><label className="block text-sm font-medium">Thực tế (VND)</label><input name="actualCost" type="number" defaultValue={editItem?.actual_cost || 0} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          </div>
          <div className="flex items-center gap-2"><input name="paid" type="checkbox" value="true" defaultChecked={editItem?.paid} className="rounded" /><label className="text-sm">Đã thanh toán</label></div>
          <div className="space-y-1.5"><label className="block text-sm font-medium">Ghi chú</label><input name="notes" defaultValue={editItem?.notes || ""} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setShowForm(false); setEditItem(null); }} className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-muted transition-colors">Hủy</button>
            <button type="submit" disabled={isPending} className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold shadow-md disabled:opacity-60 transition-all">{isPending ? "Đang lưu..." : editItem ? "Cập nhật" : "Thêm"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
