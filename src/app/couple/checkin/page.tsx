"use client";

import { useState, useEffect, useTransition } from "react";
import { QrCode, Search, UserCheck, Users, Loader2, CheckCircle2, Armchair } from "lucide-react";
import { checkInGuest, getCheckInStats } from "@/app/actions/checkins";

interface GuestCI {
  id: string; name: string; checked_in: boolean; checked_in_at: string | null;
  phone: string | null; rsvp_status: string;
  guest_seatings?: { table_id: string; tables: { table_name: string } }[];
}

export default function CheckInPage() {
  const [stats, setStats] = useState<{ total: number; checkedIn: number; guests: GuestCI[] } | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "checked" | "not">("all");
  const [lastChecked, setLastChecked] = useState<GuestCI | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const load = async () => { const d = await getCheckInStats(); setStats(d as any); setLoading(false); };
  useEffect(() => { load(); }, []);

  const guests = stats?.guests || [];
  const filtered = guests.filter(g => {
    const matchSearch = g.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || (filter === "checked" ? g.checked_in : !g.checked_in);
    return matchSearch && matchFilter;
  });

  const pct = stats ? (stats.total > 0 ? (stats.checkedIn / stats.total) * 100 : 0) : 0;

  const handleCheckIn = async (guest: GuestCI) => {
    if (guest.checked_in) return;
    startTransition(async () => {
      await checkInGuest(guest.id);
      setLastChecked({ ...guest, checked_in: true, checked_in_at: new Date().toISOString() });
      await load();
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight">Check-in QR</h1>
        <p className="mt-1 text-muted-foreground">Check-in khách mời tại lễ cưới.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Tổng khách</p><Users className="w-5 h-5 text-primary" /></div>
          <p className="mt-2 text-3xl font-bold">{stats?.total || 0}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Đã check-in</p><UserCheck className="w-5 h-5 text-emerald-600" /></div>
          <p className="mt-2 text-3xl font-bold text-emerald-600">{stats?.checkedIn || 0}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Chưa đến</p><QrCode className="w-5 h-5 text-amber-600" /></div>
          <p className="mt-2 text-3xl font-bold text-amber-600">{(stats?.total || 0) - (stats?.checkedIn || 0)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground mb-2">Tiến độ</p>
          <div className="w-full h-3 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-right text-xs text-muted-foreground mt-1">{pct.toFixed(0)}%</p>
        </div>
      </div>

      {/* Last checked-in toast */}
      {lastChecked && (
        <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-5 flex items-center gap-4 animate-fade-up">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
          <div>
            <p className="font-semibold text-emerald-800">{lastChecked.name} đã check-in!</p>
            <p className="text-sm text-emerald-600">
              {lastChecked.guest_seatings?.[0]?.tables?.table_name ? `Bàn: ${lastChecked.guest_seatings[0].tables.table_name}` : "Chưa xếp bàn"}
              {" · "}
              {new Date().toLocaleTimeString("vi-VN")}
            </p>
          </div>
          <button onClick={() => setLastChecked(null)} className="ml-auto text-emerald-400 hover:text-emerald-600">✕</button>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Tìm kiếm khách mời..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors" />
        </div>
        <div className="flex gap-2">
          {([["all", "Tất cả"], ["checked", "Đã đến"], ["not", "Chưa đến"]] as const).map(([k, v]) => (
            <button key={k} onClick={() => setFilter(k)} className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${filter === k ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>{v}</button>
          ))}
        </div>
      </div>

      {/* Guest List */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="space-y-2">
          {filtered.map((guest) => {
            const tableName = guest.guest_seatings?.[0]?.tables?.table_name;
            return (
              <div key={guest.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 ${guest.checked_in ? "border-emerald-200 bg-emerald-50/50" : "border-border bg-card hover:border-primary/30"}`}>
                <div className={`flex items-center justify-center w-10 h-10 rounded-full shrink-0 ${guest.checked_in ? "bg-emerald-100" : "bg-muted"}`}>
                  {guest.checked_in ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <QrCode className="w-5 h-5 text-muted-foreground" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{guest.name}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                    {tableName && <span className="inline-flex items-center gap-1"><Armchair className="w-3 h-3" />{tableName}</span>}
                    {guest.checked_in && guest.checked_in_at && <span>✓ {new Date(guest.checked_in_at).toLocaleTimeString("vi-VN")}</span>}
                  </div>
                </div>
                <button onClick={() => handleCheckIn(guest)} disabled={guest.checked_in || isPending} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${guest.checked_in ? "bg-emerald-100 text-emerald-600 cursor-default" : "bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5"}`}>
                  {guest.checked_in ? "Đã đến" : "Check-in"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
