"use client";

import { useState, useEffect, useTransition } from "react";
import {
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  QrCode,
  Check,
  X,
  Clock,
  Loader2,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { QRCodeSVG } from "qrcode.react";
import {
  getGuests,
  createGuest,
  updateGuest,
  deleteGuest,
} from "@/app/actions/guests";

type RsvpStatus = "pending" | "accepted" | "declined";

interface Guest {
  id: string;
  name: string;
  phone: string | null;
  rsvp_status: RsvpStatus;
  dietary_note: string | null;
  created_at: string;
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
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const loadGuests = async () => {
    const data = await getGuests();
    setGuests(data as Guest[]);
    setLoading(false);
  };

  useEffect(() => {
    loadGuests();
  }, []);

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
      if (editGuest) {
        await updateGuest(editGuest.id, formData);
      } else {
        await createGuest(formData);
      }
      setShowForm(false);
      setEditGuest(null);
      await loadGuests();
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bạn có chắc muốn xóa khách mời này?")) return;
    startTransition(async () => {
      await deleteGuest(id);
      await loadGuests();
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Khách mời</h1>
          <p className="mt-1 text-muted-foreground">
            {stats.total} khách · {stats.accepted} xác nhận · {stats.pending} chờ · {stats.declined} từ chối
          </p>
        </div>
        <button
          onClick={() => { setEditGuest(null); setShowForm(true); }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          Thêm khách
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Tìm kiếm khách mời..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "accepted", "pending", "declined"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                filter === s
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {s === "all" ? "Tất cả" : rsvpConfig[s].label}
            </button>
          ))}
        </div>
      </div>

      {/* Guest List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center">
          <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-muted mb-4">
            <Users className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg">Chưa có khách mời</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Bắt đầu bằng cách thêm khách mời đầu tiên.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tên</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">SĐT</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">RSVP</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Bàn</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ghi chú</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((guest) => {
                  const rsvp = rsvpConfig[guest.rsvp_status];
                  const RsvpIcon = rsvp.icon;
                  const tableName = guest.guest_seatings?.[0]?.tables?.table_name;

                  return (
                    <tr key={guest.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">{guest.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{guest.phone || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${rsvp.color}`}>
                          <RsvpIcon className="w-3 h-3" />
                          {rsvp.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{tableName || "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs max-w-[150px] truncate">
                        {guest.dietary_note || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setShowQR(guest)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                            title="Mã QR"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => { setEditGuest(guest); setShowForm(true); }}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                            title="Sửa"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(guest.id)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                            title="Xóa"
                          >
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

      {/* ── Add/Edit Guest Modal ─────────────────────────── */}
      <Modal
        open={showForm}
        onClose={() => { setShowForm(false); setEditGuest(null); }}
        title={editGuest ? "Chỉnh sửa khách mời" : "Thêm khách mời"}
      >
        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Tên khách mời *</label>
            <input
              name="name"
              required
              defaultValue={editGuest?.name}
              placeholder="Nguyễn Văn B"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Số điện thoại</label>
            <input
              name="phone"
              defaultValue={editGuest?.phone || ""}
              placeholder="0901234567"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Trạng thái RSVP</label>
            <select
              name="rsvpStatus"
              defaultValue={editGuest?.rsvp_status || "pending"}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
            >
              <option value="pending">Chờ phản hồi</option>
              <option value="accepted">Xác nhận</option>
              <option value="declined">Từ chối</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Ghi chú ăn uống</label>
            <input
              name="dietaryNote"
              defaultValue={editGuest?.dietary_note || ""}
              placeholder="Ăn chay, dị ứng..."
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => { setShowForm(false); setEditGuest(null); }}
              className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-muted transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold shadow-md shadow-primary/20 hover:shadow-lg disabled:opacity-60 transition-all"
            >
              {isPending ? "Đang lưu..." : editGuest ? "Cập nhật" : "Thêm"}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── QR Code Modal ────────────────────────────────── */}
      <Modal
        open={!!showQR}
        onClose={() => setShowQR(null)}
        title={`QR — ${showQR?.name}`}
      >
        {showQR && (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="p-4 bg-white rounded-2xl shadow-inner">
              <QRCodeSVG
                value={JSON.stringify({
                  guestId: showQR.id,
                  name: showQR.name,
                  rsvp: showQR.rsvp_status,
                })}
                size={200}
                level="H"
                includeMargin
              />
            </div>
            <div className="text-center">
              <p className="font-semibold text-lg">{showQR.name}</p>
              <p className="text-sm text-muted-foreground">
                RSVP: {rsvpConfig[showQR.rsvp_status].label}
              </p>
              {showQR.phone && (
                <p className="text-sm text-muted-foreground">{showQR.phone}</p>
              )}
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Quét mã QR này để check-in tại tiệc cưới
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
