"use client";

import { useState, useEffect, useTransition } from "react";
import {
  Users, Plus, Search, Pencil, Trash2, QrCode, Check, X, Clock,
  Loader2, Mail, Send, Eye, Download,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { QRCodeSVG } from "qrcode.react";
import { getGuests, createGuest, updateGuest, deleteGuest } from "@/app/actions/guests";

type RsvpStatus = "pending" | "accepted" | "declined";

interface Guest {
  id: string; name: string; phone: string | null; email: string | null;
  rsvp_status: RsvpStatus; dietary_note: string | null; created_at: string;
  guest_seatings?: { table_id: string; tables: { table_name: string } }[];
}

const rsvpConfig: Record<RsvpStatus, { label: string; color: string; icon: typeof Check }> = {
  accepted: { label: "Xác nhận", color: "text-emerald-600 bg-emerald-50", icon: Check },
  pending: { label: "Chờ phản hồi", color: "text-amber-600 bg-amber-50", icon: Clock },
  declined: { label: "Từ chối", color: "text-red-600 bg-red-50", icon: X },
};

export default function GuestsPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RsvpStatus | "all">("all");
  const [showForm, setShowForm] = useState(false);
  const [editGuest, setEditGuest] = useState<Guest | null>(null);
  const [showQR, setShowQR] = useState<Guest | null>(null);
  const [previewGuest, setPreviewGuest] = useState<Guest | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sendResult, setSendResult] = useState<{ id: string; ok: boolean; msg: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const load = async () => { setGuests(await getGuests() as Guest[]); setLoading(false); };
  useEffect(() => { load(); }, []);

  const filtered = guests.filter((g) => {
    const matchSearch = g.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || g.rsvp_status === filter;
    return matchSearch && matchFilter;
  });

  const stats = {
    total: guests.length,
    accepted: guests.filter((g) => g.rsvp_status === "accepted").length,
    pending: guests.filter((g) => g.rsvp_status === "pending").length,
    declined: guests.filter((g) => g.rsvp_status === "declined").length,
  };

  const handleSubmit = async (formData: FormData) => {
    startTransition(async () => {
      editGuest ? await updateGuest(editGuest.id, formData) : await createGuest(formData);
      setShowForm(false); setEditGuest(null); await load();
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Xóa khách mời này?")) return;
    startTransition(async () => { await deleteGuest(id); await load(); });
  };

  const handleSendInvitation = async (guest: Guest) => {
    if (!guest.email) { alert("Khách mời chưa có email!"); return; }
    setSendingId(guest.id);
    setSendResult(null);
    try {
      const res = await fetch("/api/invitation/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestId: guest.id }),
      });
      const data = await res.json();
      if (data.success) {
        setSendResult({ id: guest.id, ok: true, msg: "Đã gửi thiệp!" });
      } else {
        setSendResult({ id: guest.id, ok: false, msg: data.error || "Lỗi gửi email" });
      }
    } catch {
      setSendResult({ id: guest.id, ok: false, msg: "Lỗi kết nối" });
    }
    setSendingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">Khách mời</h1>
          <p className="mt-1 text-muted-foreground">
            {stats.total} khách · {stats.accepted} xác nhận · {stats.pending} chờ · {stats.declined} từ chối
          </p>
        </div>
        <button onClick={() => { setEditGuest(null); setShowForm(true); }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all">
          <Plus className="w-4 h-4" /> Thêm khách
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Tìm kiếm khách mời..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" />
        </div>
        <div className="flex gap-2">
          {(["all", "accepted", "pending", "declined"] as const).map((s) => (
            <button key={s} onClick={() => setFilter(s)} className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${filter === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
              {s === "all" ? "Tất cả" : rsvpConfig[s].label}
            </button>
          ))}
        </div>
      </div>

      {/* Guest List */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold text-lg">Chưa có khách mời</h3>
          <p className="text-sm text-muted-foreground mt-1">Thêm khách mời đầu tiên.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tên</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">SĐT</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">RSVP</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Bàn</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Thao tác</th>
              </tr></thead>
              <tbody>
                {filtered.map((guest) => {
                  const rsvp = rsvpConfig[guest.rsvp_status];
                  const RsvpIcon = rsvp.icon;
                  const tableName = guest.guest_seatings?.[0]?.tables?.table_name;
                  const isSending = sendingId === guest.id;
                  const result = sendResult?.id === guest.id ? sendResult : null;

                  return (
                    <tr key={guest.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">{guest.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{guest.phone || "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{guest.email || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${rsvp.color}`}>
                          <RsvpIcon className="w-3 h-3" />{rsvp.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{tableName || "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {/* Preview invitation */}
                          <button onClick={() => setPreviewGuest(guest)} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" title="Xem thiệp">
                            <Eye className="w-4 h-4" />
                          </button>
                          {/* Send invitation */}
                          <button onClick={() => handleSendInvitation(guest)} disabled={!guest.email || isSending} className={`p-1.5 rounded-lg transition-colors ${result?.ok ? "text-emerald-600 bg-emerald-50" : result && !result.ok ? "text-red-600 bg-red-50" : "text-muted-foreground hover:text-primary hover:bg-primary/10"} ${!guest.email ? "opacity-30 cursor-not-allowed" : ""}`} title={guest.email ? "Gửi thiệp qua email" : "Chưa có email"}>
                            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                          </button>
                          {/* QR */}
                          <button onClick={() => setShowQR(guest)} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" title="Mã QR">
                            <QrCode className="w-4 h-4" />
                          </button>
                          {/* Edit */}
                          <button onClick={() => { setEditGuest(guest); setShowForm(true); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" title="Sửa">
                            <Pencil className="w-4 h-4" />
                          </button>
                          {/* Delete */}
                          <button onClick={() => handleDelete(guest.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title="Xóa">
                            <Trash2 className="w-4 h-4" />
                          </button>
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

      {/* Add/Edit Guest Modal */}
      <Modal open={showForm} onClose={() => { setShowForm(false); setEditGuest(null); }} title={editGuest ? "Chỉnh sửa khách mời" : "Thêm khách mời"}>
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-1.5"><label className="block text-sm font-medium">Tên khách mời *</label><input name="name" required defaultValue={editGuest?.name} placeholder="Nguyễn Văn B" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><label className="block text-sm font-medium">Số điện thoại</label><input name="phone" defaultValue={editGuest?.phone || ""} placeholder="0901234567" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
            <div className="space-y-1.5"><label className="block text-sm font-medium">Email 📧</label><input name="email" type="email" defaultValue={editGuest?.email || ""} placeholder="guest@email.com" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          </div>
          <div className="space-y-1.5"><label className="block text-sm font-medium">Trạng thái RSVP</label><select name="rsvpStatus" defaultValue={editGuest?.rsvp_status || "pending"} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"><option value="pending">Chờ phản hồi</option><option value="accepted">Xác nhận</option><option value="declined">Từ chối</option></select></div>
          <div className="space-y-1.5"><label className="block text-sm font-medium">Ghi chú ăn uống</label><input name="dietaryNote" defaultValue={editGuest?.dietary_note || ""} placeholder="Ăn chay, dị ứng..." className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setShowForm(false); setEditGuest(null); }} className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-muted transition-colors">Hủy</button>
            <button type="submit" disabled={isPending} className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold shadow-md disabled:opacity-60 transition-all">{isPending ? "Đang lưu..." : editGuest ? "Cập nhật" : "Thêm"}</button>
          </div>
        </form>
      </Modal>

      {/* QR Code Modal */}
      <Modal open={!!showQR} onClose={() => setShowQR(null)} title={`QR — ${showQR?.name}`}>
        {showQR && (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="p-4 bg-white rounded-2xl shadow-inner">
              <QRCodeSVG value={JSON.stringify({ guestId: showQR.id, name: showQR.name })} size={200} level="H" includeMargin />
            </div>
            <p className="font-semibold text-lg">{showQR.name}</p>
            <p className="text-xs text-muted-foreground">Quét mã QR này để xem thiệp mời</p>
          </div>
        )}
      </Modal>

      {/* Invitation Preview Modal */}
      <Modal open={!!previewGuest} onClose={() => setPreviewGuest(null)} title={`Thiệp mời — ${previewGuest?.name}`}>
        {previewGuest && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-full rounded-xl overflow-hidden border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/invitation/${previewGuest.id}`} alt={`Thiệp mời ${previewGuest.name}`} className="w-full" />
            </div>
            <div className="flex gap-3 w-full">
              <a href={`/api/invitation/${previewGuest.id}`} download={`thiep-moi-${previewGuest.name}.png`} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-muted transition-colors">
                <Download className="w-4 h-4" /> Tải PNG
              </a>
              <button onClick={() => { setPreviewGuest(null); handleSendInvitation(previewGuest); }} disabled={!previewGuest.email} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold shadow-md disabled:opacity-60 transition-all">
                <Send className="w-4 h-4" /> Gửi Email
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
