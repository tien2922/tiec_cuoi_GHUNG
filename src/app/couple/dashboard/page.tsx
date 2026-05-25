"use client";

import { useState, useEffect, useTransition } from "react";
import { Users, Armchair, Heart, Loader2, CalendarDays, MapPin, Pencil, ExternalLink } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { getMyWedding, createWedding, updateWedding, getGuests } from "@/app/actions/guests";
import { getTables } from "@/app/actions/tables";

interface Wedding {
  id: string; groom_name: string; bride_name: string;
  wedding_date: string | null; venue: string | null; venue_map_url: string | null;
}

export default function CoupleDashboardPage() {
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [showSetup, setShowSetup] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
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

  useEffect(() => { loadData(); }, []);

  const handleCreateWedding = async (formData: FormData) => {
    startTransition(async () => {
      await createWedding(formData);
      setShowSetup(false); await loadData();
    });
  };

  const handleEditWedding = async (formData: FormData) => {
    startTransition(async () => {
      await updateWedding(formData);
      setShowEdit(false); await loadData();
    });
  };

  if (loading) return <div className="flex items-center justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;

  const stats = [
    { label: "Khách mời", value: guestCount.toString(), icon: Users },
    { label: "Bàn tiệc", value: tableCount.toString(), icon: Armchair },
    { label: "Đã xác nhận", value: acceptedCount.toString(), icon: Heart },
  ];

  const WeddingForm = ({ onSubmit, defaultValues }: { onSubmit: (fd: FormData) => void; defaultValues?: Wedding }) => (
    <form action={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Tên chú rể *</label>
          <input name="groomName" required defaultValue={defaultValues?.groom_name} placeholder="Nguyễn Văn A" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" />
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Tên cô dâu *</label>
          <input name="brideName" required defaultValue={defaultValues?.bride_name} placeholder="Trần Thị B" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" />
        </div>
      </div>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium">Ngày cưới</label>
        <input name="weddingDate" type="date" defaultValue={defaultValues?.wedding_date || ""} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" />
      </div>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium">Địa điểm</label>
        <input name="venue" defaultValue={defaultValues?.venue || ""} placeholder="Trung tâm tiệc cưới ABC" className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" />
      </div>
      <div className="space-y-1.5">
        <label className="block text-sm font-medium">Link Google Maps 🗺️</label>
        <input name="venueMapUrl" defaultValue={defaultValues?.venue_map_url || ""} placeholder="https://maps.google.com/..." className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" />
        <p className="text-xs text-muted-foreground">Mở Google Maps → tìm địa điểm → bấm &quot;Chia sẻ&quot; → copy link</p>
      </div>
      <button type="submit" disabled={isPending} className="w-full rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold shadow-md shadow-primary/20 hover:shadow-lg disabled:opacity-60 transition-all">
        {isPending ? "Đang lưu..." : defaultValues ? "Cập nhật" : "Tạo tiệc cưới"}
      </button>
    </form>
  );

  return (
    <div className="space-y-8">
      {wedding ? (
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight">
              {wedding.groom_name} 💍 {wedding.bride_name}
            </h1>
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
              {wedding.wedding_date && (
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="w-4 h-4" />
                  {new Date(wedding.wedding_date).toLocaleDateString("vi-VN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                </span>
              )}
              {wedding.venue && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4" />{wedding.venue}
                </span>
              )}
              {wedding.venue_map_url && (
                <a href={wedding.venue_map_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                  <ExternalLink className="w-4 h-4" />Xem bản đồ
                </a>
              )}
            </div>
          </div>
          <button onClick={() => setShowEdit(true)} className="p-2 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" title="Chỉnh sửa">
            <Pencil className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">Chào mừng! 💍</h1>
          <p className="mt-1 text-muted-foreground">Hãy tạo tiệc cưới để bắt đầu.</p>
        </div>
      )}

      {wedding && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="group rounded-2xl border border-border bg-card p-5 hover:border-accent/30 hover:shadow-lg transition-all duration-300">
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

      {/* Google Maps embed preview */}
      {wedding?.venue_map_url && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold mb-3 flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> Địa điểm tiệc cưới</h3>
          <a href={wedding.venue_map_url} target="_blank" rel="noopener noreferrer" className="block rounded-xl overflow-hidden border border-border hover:border-primary/30 transition-colors">
            <div className="bg-cream p-8 text-center">
              <MapPin className="w-12 h-12 mx-auto text-primary mb-3" />
              <p className="font-semibold">{wedding.venue}</p>
              <p className="text-sm text-primary mt-1">Bấm để mở Google Maps →</p>
            </div>
          </a>
        </div>
      )}

      {!wedding && (
        <button onClick={() => setShowSetup(true)} className="w-full rounded-2xl border-2 border-dashed border-accent/30 bg-accent/5 p-12 text-center hover:border-accent/50 transition-colors">
          <Heart className="w-12 h-12 mx-auto text-accent mb-4" />
          <p className="font-semibold text-lg">Tạo tiệc cưới đầu tiên</p>
          <p className="text-sm text-muted-foreground mt-1">Nhập thông tin cặp đôi để bắt đầu quản lý</p>
        </button>
      )}

      <Modal open={showSetup && !wedding} onClose={() => setShowSetup(false)} title="Tạo tiệc cưới">
        <WeddingForm onSubmit={handleCreateWedding} />
      </Modal>

      <Modal open={showEdit && !!wedding} onClose={() => setShowEdit(false)} title="Chỉnh sửa tiệc cưới">
        <WeddingForm onSubmit={handleEditWedding} defaultValues={wedding!} />
      </Modal>
    </div>
  );
}
