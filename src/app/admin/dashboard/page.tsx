"use client";

import { useState, useEffect } from "react";
import { Users, Heart, Armchair, Building2, Loader2, CalendarDays } from "lucide-react";
import { getAdminStats, getAllWeddings } from "@/app/actions/admin";

interface Wedding {
  id: string; groom_name: string; bride_name: string; wedding_date: string | null;
  venue: string | null; created_at: string;
  users: { full_name: string } | null;
  guests: { id: string }[]; tables: { id: string }[];
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ users: 0, weddings: 0, guests: 0, vendors: 0 });
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [s, w] = await Promise.all([getAdminStats(), getAllWeddings()]);
      setStats(s); setWeddings(w as Wedding[]); setLoading(false);
    })();
  }, []);

  if (loading) return <div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Quản lý tổng quan tất cả đám cưới.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Người dùng", value: stats.users, icon: Users, color: "text-blue-600 bg-blue-50" },
          { label: "Đám cưới", value: stats.weddings, icon: Heart, color: "text-pink-600 bg-pink-50" },
          { label: "Khách mời", value: stats.guests, icon: Armchair, color: "text-emerald-600 bg-emerald-50" },
          { label: "Đối tác", value: stats.vendors, icon: Building2, color: "text-purple-600 bg-purple-50" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${color}`}><Icon className="w-5 h-5" /></div>
            </div>
            <p className="mt-2 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="font-serif text-xl font-semibold mb-4">Danh sách đám cưới</h2>
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Cặp đôi</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Người tạo</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ngày cưới</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Địa điểm</th>
                <th className="px-4 py-3 text-center font-medium text-muted-foreground">Khách</th>
                <th className="px-4 py-3 text-center font-medium text-muted-foreground">Bàn</th>
              </tr></thead>
              <tbody>
                {weddings.map((w) => (
                  <tr key={w.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium">{w.groom_name} 💍 {w.bride_name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{w.users?.full_name || "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{w.wedding_date ? new Date(w.wedding_date).toLocaleDateString("vi-VN") : "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{w.venue || "—"}</td>
                    <td className="px-4 py-3 text-center">{w.guests?.length || 0}</td>
                    <td className="px-4 py-3 text-center">{w.tables?.length || 0}</td>
                  </tr>
                ))}
                {weddings.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Chưa có đám cưới nào.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
