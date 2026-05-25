import { ImageResponse } from "next/og";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ guestId: string }> }
) {
  const { guestId } = await params;
  const supabase = await createClient();

  const { data: guest } = await supabase
    .from("guests")
    .select(
      "*, guest_seatings(table_id, tables(table_name)), weddings(groom_name, bride_name, wedding_date, venue, venue_map_url)"
    )
    .eq("id", guestId)
    .single();

  if (!guest) {
    return new Response("Guest not found", { status: 404 });
  }

  const wedding = (guest as any).weddings;
  const tableName =
    (guest as any).guest_seatings?.[0]?.tables?.table_name || "Chưa xếp";
  const weddingDate = wedding?.wedding_date
    ? new Date(wedding.wedding_date).toLocaleDateString("vi-VN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Chưa ấn định";

  return new ImageResponse(
    (
      <div
        style={{
          width: "800px",
          height: "1100px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #faf8f4 0%, #f5f0e8 50%, #faf8f4 100%)",
          fontFamily: "serif",
          position: "relative",
        }}
      >
        {/* Border frame */}
        <div
          style={{
            position: "absolute",
            inset: "20px",
            border: "2px solid #c9a96e",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: "28px",
            border: "1px solid #c9a96e40",
            display: "flex",
          }}
        />

        {/* Top ornament */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "8px",
            color: "#c9a96e",
            fontSize: "18px",
            letterSpacing: "8px",
          }}
        >
          ✦ ✦ ✦
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: "16px",
            letterSpacing: "6px",
            color: "#8b7355",
            textTransform: "uppercase",
            marginBottom: "16px",
            display: "flex",
          }}
        >
          THIỆP MỜI
        </div>

        <div
          style={{
            fontSize: "14px",
            color: "#8b7355",
            marginBottom: "20px",
            display: "flex",
          }}
        >
          Trân trọng kính mời
        </div>

        {/* Guest name */}
        <div
          style={{
            fontSize: "42px",
            fontWeight: 700,
            color: "#2c2420",
            marginBottom: "8px",
            display: "flex",
          }}
        >
          {guest.name}
        </div>

        {/* Guest info */}
        {guest.phone && (
          <div
            style={{
              fontSize: "14px",
              color: "#8b7355",
              marginBottom: "4px",
              display: "flex",
            }}
          >
            📞 {guest.phone}
          </div>
        )}
        {guest.email && (
          <div
            style={{
              fontSize: "14px",
              color: "#8b7355",
              marginBottom: "12px",
              display: "flex",
            }}
          >
            ✉️ {guest.email}
          </div>
        )}

        {/* Divider */}
        <div
          style={{
            width: "120px",
            height: "1px",
            background: "#c9a96e",
            margin: "16px 0",
            display: "flex",
          }}
        />

        {/* Event label */}
        <div
          style={{
            fontSize: "14px",
            color: "#8b7355",
            letterSpacing: "4px",
            marginBottom: "16px",
            display: "flex",
          }}
        >
          ĐẾN DỰ LỄ CƯỚI CỦA
        </div>

        {/* Couple names */}
        <div
          style={{
            fontSize: "48px",
            fontWeight: 700,
            color: "#b8860b",
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          {wedding?.groom_name || "Chú rể"}
        </div>
        <div
          style={{
            fontSize: "24px",
            color: "#c9a96e",
            margin: "4px 0",
            display: "flex",
          }}
        >
          &
        </div>
        <div
          style={{
            fontSize: "48px",
            fontWeight: 700,
            color: "#b8860b",
            marginBottom: "20px",
            display: "flex",
          }}
        >
          {wedding?.bride_name || "Cô dâu"}
        </div>

        {/* Divider */}
        <div
          style={{
            width: "80px",
            height: "1px",
            background: "#c9a96e",
            margin: "8px 0 20px",
            display: "flex",
          }}
        />

        {/* Date */}
        <div
          style={{
            fontSize: "18px",
            color: "#2c2420",
            fontWeight: 600,
            marginBottom: "8px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          📅 {weddingDate}
        </div>

        {/* Venue */}
        {wedding?.venue && (
          <div
            style={{
              fontSize: "16px",
              color: "#8b7355",
              marginBottom: "8px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            📍 {wedding.venue}
          </div>
        )}

        {/* Google Maps link */}
        {wedding?.venue_map_url && (
          <div
            style={{
              fontSize: "13px",
              color: "#b8860b",
              marginBottom: "12px",
              display: "flex",
            }}
          >
            🗺️ Xem bản đồ: {wedding.venue_map_url}
          </div>
        )}

        {/* Table assignment */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            background: "#c9a96e15",
            border: "1px solid #c9a96e40",
            borderRadius: "16px",
            padding: "16px 40px",
            marginTop: "12px",
          }}
        >
          <div
            style={{
              fontSize: "13px",
              color: "#8b7355",
              letterSpacing: "3px",
              marginBottom: "6px",
              display: "flex",
            }}
          >
            VỊ TRÍ NGỒI
          </div>
          <div
            style={{
              fontSize: "28px",
              fontWeight: 700,
              color: "#b8860b",
              display: "flex",
            }}
          >
            🪑 {tableName}
          </div>
        </div>

        {/* Bottom ornament */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginTop: "28px",
            color: "#c9a96e",
            fontSize: "14px",
            letterSpacing: "6px",
          }}
        >
          ✦ ✦ ✦
        </div>

        <div
          style={{
            fontSize: "12px",
            color: "#8b735580",
            marginTop: "16px",
            display: "flex",
          }}
        >
          Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi
        </div>
      </div>
    ),
    {
      width: 800,
      height: 1100,
    }
  );
}
