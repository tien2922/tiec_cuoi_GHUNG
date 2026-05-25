import { Users, CalendarDays, QrCode, Armchair } from "lucide-react";

const stats = [
  { label: "Tổng tiệc cưới", value: "—", icon: CalendarDays },
  { label: "Tổng khách mời", value: "—", icon: Users },
  { label: "Tổng bàn tiệc", value: "—", icon: Armchair },
  { label: "Mã QR đã tạo", value: "—", icon: QrCode },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Tổng quan hệ thống quản lý tiệc cưới.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="group rounded-2xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                {label}
              </p>
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary group-hover:scale-110 transition-transform duration-300">
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-card-foreground">
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Placeholder content */}
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">
          Bảng điều khiển chi tiết sẽ được phát triển trong các giai đoạn tiếp
          theo.
        </p>
      </div>
    </div>
  );
}
