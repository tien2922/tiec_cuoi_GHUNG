import Link from "next/link";
import { Heart, Users, QrCode, Armchair } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* ── Hero ─────────────────────────────────────────── */}
      <header className="relative flex flex-col items-center justify-center flex-1 px-6 py-24 text-center overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10 -z-10" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-accent/5 rounded-full blur-3xl -z-10" />

        {/* Icon */}
        <div className="flex items-center justify-center w-20 h-20 mb-8 rounded-full bg-primary/10 ring-1 ring-primary/20">
          <Heart className="w-10 h-10 text-primary" />
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Wedding Manager
        </h1>
        <p className="mt-4 text-lg sm:text-xl text-muted-foreground max-w-xl leading-relaxed">
          Quản lý tiệc cưới chuyên nghiệp — danh sách khách mời, sắp xếp bàn
          tiệc, RSVP và mã QR tất cả trong một.
        </p>

        <Link
          href="/login"
          className="mt-10 inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-semibold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
        >
          Bắt đầu ngay
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
        </Link>
      </header>

      {/* ── Features ─────────────────────────────────────── */}
      <section className="px-6 py-20 bg-muted/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Tính năng nổi bật
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Users,
                title: "Quản lý khách mời",
                desc: "Thêm, chỉnh sửa và theo dõi trạng thái RSVP của từng khách.",
              },
              {
                icon: Armchair,
                title: "Sắp xếp bàn tiệc",
                desc: "Kéo thả để sắp xếp chỗ ngồi, kiểm soát sức chứa từng bàn.",
              },
              {
                icon: QrCode,
                title: "Mã QR thông minh",
                desc: "Tạo mã QR riêng cho mỗi khách mời để check-in nhanh chóng.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg text-card-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="px-6 py-8 text-center text-sm text-muted-foreground border-t border-border">
        © {new Date().getFullYear()} Wedding Manager · Built with{" "}
        <Heart className="inline w-4 h-4 text-primary align-text-bottom" />
      </footer>
    </div>
  );
}
