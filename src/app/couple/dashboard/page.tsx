"use client";

import { useState, useEffect, useTransition } from "react";
import { Users, Armchair, QrCode, Heart, Loader2, CalendarDays, MapPin } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { getMyWedding, createWedding, getGuests } from "@/app/actions/guests";
import { getTables } from "@/app/actions/tables";

interface Wedding {
  id: string;
  groom_name: string;
  bride_name: string;
  wedding_date: string | null;
  venue: string | null;
}

export default function CoupleDashboardPage() {
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [showSetup, setShowSetup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [guestCount, setGuestCount] = useState(0);
  const [acceptedCount, setAcceptedCount] = useState(0);
  const [tableCount, setTableCount] = useState(0);
  const [isPending, startTransition] = useTransition();

  const loadData = async () => {
    const w = await getMyWedding();
    setWedding(w as Wedding | null);
    if (!w) {
      setShowSetup(true);
    } else {
      const [guests, tables] = await Promise.all([getGuests(), getTables()]);
      setGuestCount((guests as any[]).length);
      setAcceptedCount((guests as any[]).filter((g: any) => g.rsvp_status === "accepted").length);
      setTableCount((tables as any[]).length);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateWedding = async (formData: FormData) => {
    startTransition(async () => {
      await createWedding(formData);
      setShowSetup(false);
      await loadData();
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  const stats = [
    { label: "Khách mời", value: guestCount.toString(), icon: Users },
    { label: "Bàn tiệc", value: tableCount.toString(), icon: Armchair },
    { label: "Đã xác nhận", value: acceptedCount.toString(), icon: Heart },
    { label: "Mã QR", value: guestCount.toString(), icon: QrCode },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      {wedding ? (
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {wedding.groom_name} 💍 {wedding.bride_name}
          </h1>
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
            {wedding.wedding_date && (
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="w-4 h-4" />
                {new Date(wedding.wedding_date).toLocaleDateString("vi-VN", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            )}
            {wedding.venue && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {wedding.venue}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Chào mừng! 💍</h1>
          <p className="mt-1 text-muted-foreground">
            Hãy tạo tiệc cưới để bắt đầu.
          </p>
        </div>
      )}

      {/* Stat Cards */}
      {wedding && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="group rounded-2xl border border-border bg-card p-5 hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5 transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-card-foreground">{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* No wedding — show setup prompt */}
      {!wedding && (
        <button
          onClick={() => setShowSetup(true)}
          className="w-full rounded-2xl border-2 border-dashed border-accent/30 bg-accent/5 p-12 text-center hover:border-accent/50 transition-colors"
        >
          <Heart className="w-12 h-12 mx-auto text-accent mb-4" />
          <p className="font-semibold text-lg">Tạo tiệc cưới đầu tiên</p>
          <p className="text-sm text-muted-foreground mt-1">
            Nhập thông tin cặp đôi để bắt đầu quản lý
          </p>
        </button>
      )}

      {/* ── Wedding Setup Modal ──────────────────────────── */}
      <Modal
        open={showSetup && !wedding}
        onClose={() => setShowSetup(false)}
        title="Tạo tiệc cưới"
      >
        <form action={handleCreateWedding} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">Tên chú rể *</label>
              <input
                name="groomName"
                required
                placeholder="Nguyễn Văn A"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">Tên cô dâu *</label>
              <input
                name="brideName"
                required
                placeholder="Trần Thị B"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Ngày cưới</label>
            <input
              name="weddingDate"
              type="date"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Địa điểm</label>
            <input
              name="venue"
              placeholder="Trung tâm tiệc cưới ABC"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold shadow-md shadow-primary/20 hover:shadow-lg disabled:opacity-60 transition-all"
          >
            {isPending ? "Đang tạo..." : "Tạo tiệc cưới"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
