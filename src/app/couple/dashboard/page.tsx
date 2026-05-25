import { Users, Armchair, QrCode, Heart } from "lucide-react";

const stats = [
  { label: "Khách mời", value: "—", icon: Users },
  { label: "Bàn tiệc", value: "—", icon: Armchair },
  { label: "Đã xác nhận", value: "—", icon: Heart },
  { label: "Mã QR", value: "—", icon: QrCode },
];

export default function CoupleDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Chào mừng trở lại 💍
        </h1>
        <p className="mt-1 text-muted-foreground">
          Tổng quan tiệc cưới của bạn.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="group rounded-2xl border border-border bg-card p-5 hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5 transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                {label}
              </p>
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent group-hover:scale-110 transition-transform duration-300">
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-card-foreground">
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Placeholder */}
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">
          Chi tiết tiệc cưới và lịch trình sẽ được hiển thị ở đây.
        </p>
      </div>
    </div>
  );
}
