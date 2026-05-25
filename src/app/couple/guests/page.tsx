import { Users, Plus, Search } from "lucide-react";

export default function GuestsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Khách mời</h1>
          <p className="mt-1 text-muted-foreground">
            Quản lý danh sách khách mời và trạng thái RSVP.
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200">
          <Plus className="w-4 h-4" />
          Thêm khách
        </button>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Tìm kiếm khách mời..."
          className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20 transition-colors"
        />
      </div>

      {/* Empty state */}
      <div className="rounded-2xl border border-border bg-card p-12 text-center">
        <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-muted mb-4">
          <Users className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-lg text-card-foreground">
          Chưa có khách mời
        </h3>
        <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">
          Bắt đầu bằng cách thêm khách mời đầu tiên. Bạn có thể quản lý trạng
          thái RSVP và ghi chú cho mỗi khách.
        </p>
      </div>
    </div>
  );
}
