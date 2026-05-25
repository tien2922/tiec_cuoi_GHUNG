import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  Users,
  Armchair,
  QrCode,
  ArrowRight,
  Sparkles,
  Clock,
  DollarSign,
  Smartphone,
} from "lucide-react";

/* ────────────────────────────────────────────────────────────
   Circular Text Component
   ──────────────────────────────────────────────────────────── */
function CircularText({ text }: { text: string }) {
  const chars = text.split("");
  const degree = 360 / chars.length;

  return (
    <div className="relative w-32 h-32 animate-spin-slow">
      {chars.map((char, i) => (
        <span
          key={i}
          className="absolute left-1/2 top-0 origin-[0_64px] text-[11px] font-medium tracking-widest uppercase text-primary"
          style={{ transform: `rotate(${degree * i}deg)` }}
        >
          {char}
        </span>
      ))}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Section Heading Component
   ──────────────────────────────────────────────────────────── */
function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-16">
      <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">
        ✦ {eyebrow} ✦
      </p>
      <h2 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-foreground leading-tight">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base text-muted-foreground leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   LANDING PAGE
   ════════════════════════════════════════════════════════════ */
export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* ── NAVBAR ──────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
            <span className="font-serif text-xl font-semibold tracking-tight">
              Wedding Manager
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#about" className="hover:text-foreground transition-colors">
              Về chúng tôi
            </a>
            <a href="#services" className="hover:text-foreground transition-colors">
              Tính năng
            </a>
            <a href="#reasons" className="hover:text-foreground transition-colors">
              Lý do chọn
            </a>
          </div>

          <Link
            href="/login"
            className="px-5 py-2 rounded-full border border-primary text-primary text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-all duration-300"
          >
            Đăng nhập
          </Link>
        </div>
      </nav>

      {/* ── HERO SECTION ───────────────────────────────────── */}
      <section className="relative min-h-screen flex">
        {/* Left — Text */}
        <div className="relative z-10 flex flex-col justify-center w-full lg:w-1/2 px-8 sm:px-16 lg:px-20 py-32">
          {/* Circular text badge */}
          <div className="absolute top-28 right-8 lg:right-16 hidden sm:block">
            <div className="relative">
              <CircularText text="· Quản lý tiệc cưới hoàn hảo · " />
              <Heart className="absolute inset-0 m-auto w-5 h-5 text-primary" />
            </div>
          </div>

          <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-6">
            Wedding Management Platform
          </p>

          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-medium leading-[1.1] tracking-tight">
            Wedding
            <br />
            <span className="italic text-primary">Manager</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md">
            Quản lý tiệc cưới chuyên nghiệp — danh sách khách mời, sắp xếp bàn
            tiệc, RSVP và mã QR tất cả trong một.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-start gap-4">
            <Link
              href="/login"
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-primary text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300"
            >
              Bắt đầu ngay
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="#services"
              className="inline-flex items-center gap-2 px-6 py-4 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Khám phá tính năng
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 flex gap-10 border-t border-border pt-8">
            <div>
              <p className="font-serif text-3xl font-semibold text-foreground">500+</p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">
                Tiệc cưới
              </p>
            </div>
            <div>
              <p className="font-serif text-3xl font-semibold text-foreground">10K+</p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">
                Khách mời
              </p>
            </div>
            <div>
              <p className="font-serif text-3xl font-semibold text-foreground">99%</p>
              <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">
                Hài lòng
              </p>
            </div>
          </div>
        </div>

        {/* Right — Hero Image */}
        <div className="hidden lg:block w-1/2 relative">
          <Image
            src="/images/hero-wedding.png"
            alt="Luxury wedding couple"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/20 to-transparent" />
        </div>
      </section>

      {/* ── ABOUT SECTION ──────────────────────────────────── */}
      <section id="about" className="py-24 sm:py-32 px-6 bg-cream">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Về chúng tôi"
            title="Đơn giản hóa ngày trọng đại"
            description="Chúng tôi giúp bạn tổ chức một tiệc cưới hoàn hảo mà không phải lo lắng, kết hợp giữa công nghệ hiện đại và sự tinh tế."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Image 1 */}
            <div className="lg:col-span-4 relative aspect-[3/4] rounded-2xl overflow-hidden group">
              <Image
                src="/images/wedding-bouquet.png"
                alt="Wedding bouquet"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>

            {/* Text Center */}
            <div className="lg:col-span-4 flex flex-col items-center text-center py-8 lg:py-0">
              <div className="w-16 h-px bg-primary mb-8" />
              <p className="font-serif text-2xl italic text-foreground leading-relaxed">
                &ldquo;Mỗi đám cưới là một câu chuyện tình yêu — chúng tôi giúp
                bạn viết nên câu chuyện đó một cách hoàn hảo nhất.&rdquo;
              </p>
              <div className="w-16 h-px bg-primary mt-8" />
              <p className="mt-6 text-sm text-muted-foreground leading-relaxed max-w-sm">
                Từ quản lý danh sách khách mời đến sắp xếp bàn tiệc, từ RSVP
                trực tuyến đến check-in bằng mã QR — tất cả đều được tự động hóa
                để bạn tận hưởng ngày vui trọn vẹn.
              </p>
            </div>

            {/* Image 2 */}
            <div className="lg:col-span-4 relative aspect-[3/4] rounded-2xl overflow-hidden group">
              <Image
                src="/images/wedding-table.png"
                alt="Wedding table setup"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES / FEATURES SECTION ────────────────────── */}
      <section id="services" className="py-24 sm:py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Tính năng nổi bật"
            title="Mọi thứ bạn cần"
            description="Ba tính năng cốt lõi giúp quản lý tiệc cưới trở nên đơn giản và chuyên nghiệp."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: "Danh sách khách mời",
                desc: "Thêm, chỉnh sửa và theo dõi trạng thái RSVP của từng khách mời. Tìm kiếm và lọc nhanh chóng với giao diện trực quan.",
              },
              {
                icon: Armchair,
                title: "Sắp xếp bàn tiệc",
                desc: "Tạo sơ đồ bàn tiệc, quản lý sức chứa và gán khách mời vào từng bàn. Theo dõi tỷ lệ lấp đầy theo thời gian thực.",
              },
              {
                icon: QrCode,
                title: "RSVP & Mã QR",
                desc: "Mỗi khách mời nhận một mã QR riêng để check-in nhanh chóng. Theo dõi xác nhận tham dự và ghi chú ăn uống.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="group relative p-8 rounded-2xl border border-border bg-card hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500"
              >
                {/* Icon */}
                <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-cream text-primary mb-6 group-hover:scale-110 transition-transform duration-500">
                  <Icon className="w-6 h-6" />
                </div>

                <h3 className="font-serif text-xl font-semibold mb-3">
                  {title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  {desc}
                </p>

                <a
                  href="/signup"
                  className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:gap-3 transition-all duration-300"
                >
                  Bắt đầu sử dụng
                  <ArrowRight className="w-4 h-4" />
                </a>

                {/* Decorative corner */}
                <div className="absolute top-0 right-0 w-20 h-20 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute top-4 right-4 w-8 h-px bg-primary" />
                  <div className="absolute top-4 right-4 w-px h-8 bg-primary" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE US / REASONS ────────────────────────── */}
      <section id="reasons" className="py-24 sm:py-32 px-6 bg-cream">
        <div className="max-w-7xl mx-auto">
          <SectionHeading
            eyebrow="Tại sao chọn chúng tôi"
            title="Lý do để tin tưởng"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: "01",
                icon: DollarSign,
                title: "Tối ưu hóa ngân sách",
                desc: "Quản lý chi phí chính xác, tránh phát sinh không cần thiết với báo cáo tài chính chi tiết.",
              },
              {
                num: "02",
                icon: Clock,
                title: "Tiết kiệm thời gian",
                desc: "Tự động hóa quy trình quản lý, giảm 80% thời gian so với phương pháp truyền thống.",
              },
              {
                num: "03",
                icon: Sparkles,
                title: "Dễ dàng sắp xếp",
                desc: "Giao diện kéo thả trực quan, sắp xếp bàn tiệc và chỗ ngồi chỉ trong vài phút.",
              },
              {
                num: "04",
                icon: Smartphone,
                title: "Check-in hiện đại",
                desc: "Mã QR cho mỗi khách mời, check-in tức thì không cần danh sách giấy.",
              },
            ].map(({ num, icon: Icon, title, desc }) => (
              <div
                key={num}
                className="group relative p-8 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-500"
              >
                {/* Number */}
                <span className="font-serif text-5xl font-bold text-primary/10 group-hover:text-primary/20 transition-colors duration-500">
                  {num}
                </span>

                <div className="mt-4 flex items-center justify-center w-12 h-12 rounded-xl bg-cream text-primary mb-4">
                  <Icon className="w-5 h-5" />
                </div>

                <h3 className="font-serif text-lg font-semibold mb-2">
                  {title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA SECTION ────────────────────────────────────── */}
      <section className="py-24 sm:py-32 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs tracking-[0.3em] uppercase text-primary font-medium mb-3">
            ✦ Sẵn sàng? ✦
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight leading-tight">
            Bắt đầu tổ chức
            <br />
            <span className="italic text-primary">tiệc cưới hoàn hảo</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground max-w-lg mx-auto">
            Tạo tài khoản miễn phí và bắt đầu quản lý ngày trọng đại của bạn ngay
            hôm nay.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-primary text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-300"
            >
              Đăng ký miễn phí
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-border text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary transition-all duration-300"
            >
              Đã có tài khoản? Đăng nhập
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────── */}
      <footer className="border-t border-border bg-cream">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            {/* Left */}
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              <span className="font-serif text-lg font-semibold">
                Wedding Manager
              </span>
            </div>

            {/* Center */}
            <p className="text-center text-sm text-muted-foreground">
              © {new Date().getFullYear()} Wedding Manager · Built with{" "}
              <span className="font-semibold text-primary">Phan Gia Hưng</span>
            </p>

            {/* Right */}
            <div className="flex items-center justify-end gap-6 text-sm text-muted-foreground">
              <a href="#about" className="hover:text-foreground transition-colors">
                Về chúng tôi
              </a>
              <a href="#services" className="hover:text-foreground transition-colors">
                Tính năng
              </a>
              <a href="/login" className="hover:text-foreground transition-colors">
                Đăng nhập
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
