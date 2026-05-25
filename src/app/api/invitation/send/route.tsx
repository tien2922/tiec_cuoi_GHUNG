import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { ImageResponse } from "next/og";
import { createClient } from "@/lib/supabase/server";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

function generateInvitationJSX(guest: any, wedding: any, tableName: string, weddingDate: string) {
  return (
    <div
      style={{
        width: "800px", height: "1100px", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg, #faf8f4 0%, #f5f0e8 50%, #faf8f4 100%)",
        fontFamily: "serif", position: "relative",
      }}
    >
      <div style={{ position: "absolute", inset: "20px", border: "2px solid #c9a96e", display: "flex" }} />
      <div style={{ position: "absolute", inset: "28px", border: "1px solid #c9a96e40", display: "flex" }} />

      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px", color: "#c9a96e", fontSize: "18px", letterSpacing: "8px" }}>
        ✦ ✦ ✦
      </div>

      <div style={{ fontSize: "16px", letterSpacing: "6px", color: "#8b7355", textTransform: "uppercase", marginBottom: "16px", display: "flex" }}>
        THIỆP MỜI
      </div>

      <div style={{ fontSize: "14px", color: "#8b7355", marginBottom: "20px", display: "flex" }}>
        Trân trọng kính mời
      </div>

      <div style={{ fontSize: "42px", fontWeight: 700, color: "#2c2420", marginBottom: "8px", display: "flex" }}>
        {guest.name}
      </div>

      {guest.phone && (
        <div style={{ fontSize: "14px", color: "#8b7355", marginBottom: "4px", display: "flex" }}>
          SĐT: {guest.phone}
        </div>
      )}
      {guest.email && (
        <div style={{ fontSize: "14px", color: "#8b7355", marginBottom: "12px", display: "flex" }}>
          Email: {guest.email}
        </div>
      )}

      <div style={{ width: "120px", height: "1px", background: "#c9a96e", margin: "16px 0", display: "flex" }} />

      <div style={{ fontSize: "14px", color: "#8b7355", letterSpacing: "4px", marginBottom: "16px", display: "flex" }}>
        ĐẾN DỰ LỄ CƯỚI CỦA
      </div>

      <div style={{ fontSize: "48px", fontWeight: 700, color: "#b8860b", display: "flex" }}>
        {wedding?.groom_name || "Chú rể"}
      </div>
      <div style={{ fontSize: "24px", color: "#c9a96e", margin: "4px 0", display: "flex" }}>
        &
      </div>
      <div style={{ fontSize: "48px", fontWeight: 700, color: "#b8860b", marginBottom: "20px", display: "flex" }}>
        {wedding?.bride_name || "Cô dâu"}
      </div>

      <div style={{ width: "80px", height: "1px", background: "#c9a96e", margin: "8px 0 20px", display: "flex" }} />

      <div style={{ fontSize: "18px", color: "#2c2420", fontWeight: 600, marginBottom: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
        {weddingDate}
      </div>

      {wedding?.venue && (
        <div style={{ fontSize: "16px", color: "#8b7355", marginBottom: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
          Địa điểm: {wedding.venue}
        </div>
      )}

      {wedding?.venue_map_url && (
        <div style={{ fontSize: "13px", color: "#b8860b", marginBottom: "12px", display: "flex" }}>
          Bản đồ: {wedding.venue_map_url}
        </div>
      )}

      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center",
        background: "#c9a96e15", border: "1px solid #c9a96e40",
        borderRadius: "16px", padding: "16px 40px", marginTop: "12px",
      }}>
        <div style={{ fontSize: "13px", color: "#8b7355", letterSpacing: "3px", marginBottom: "6px", display: "flex" }}>
          VỊ TRÍ NGỒI
        </div>
        <div style={{ fontSize: "28px", fontWeight: 700, color: "#b8860b", display: "flex" }}>
          {tableName}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "28px", color: "#c9a96e", fontSize: "14px", letterSpacing: "6px" }}>
        ✦ ✦ ✦
      </div>

      <div style={{ fontSize: "12px", color: "#8b735580", marginTop: "16px", display: "flex" }}>
        Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi
      </div>
    </div>
  );
}

export async function POST(request: Request) {
  try {
    const { guestId } = await request.json();
    const supabase = await createClient();

    const { data: guest, error: guestError } = await supabase
      .from("guests")
      .select(
        "*, guest_seatings(table_id, tables(table_name)), weddings(groom_name, bride_name, wedding_date, venue, venue_map_url)"
      )
      .eq("id", guestId)
      .single();

    if (guestError || !guest) {
      console.error("Guest fetch error:", guestError);
      return NextResponse.json({ error: "Guest not found" }, { status: 404 });
    }

    if (!guest.email) {
      return NextResponse.json({ error: "Guest has no email" }, { status: 400 });
    }

    const wedding = (guest as any).weddings;
    const tableName = (guest as any).guest_seatings?.[0]?.tables?.table_name || "Chưa xếp bàn";
    const weddingDate = wedding?.wedding_date
      ? new Date(wedding.wedding_date).toLocaleDateString("vi-VN", {
          weekday: "long", year: "numeric", month: "long", day: "numeric",
        })
      : "Chưa ấn định";

    // Generate invitation PNG directly (no internal HTTP fetch needed)
    const imageResponse = new ImageResponse(
      generateInvitationJSX(guest, wedding, tableName, weddingDate),
      { width: 800, height: 1100 }
    );

    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());

    const senderName = `${wedding?.groom_name || ""} & ${wedding?.bride_name || ""}`;

    const mapLink = wedding?.venue_map_url
      ? `<p>📍 <a href="${wedding.venue_map_url}" style="color:#b8860b;">Xem bản đồ địa điểm</a></p>`
      : "";

    // Send email via Gmail SMTP
    const info = await transporter.sendMail({
      from: `"${senderName} - Wedding" <${process.env.SMTP_EMAIL}>`,
      to: guest.email,
      subject: `💍 Thiệp mời cưới - ${senderName}`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; text-align: center; padding: 20px; background: #faf8f4;">
          <p style="color: #8b7355; font-size: 14px;">Kính gửi <strong>${guest.name}</strong>,</p>
          <p style="color: #2c2420; font-size: 16px;">
            Chúng tôi trân trọng kính mời bạn đến dự lễ cưới của
            <strong style="color: #b8860b;"> ${senderName}</strong>
          </p>
          ${weddingDate ? `<p style="color: #2c2420;">📅 ${weddingDate}</p>` : ""}
          ${wedding?.venue ? `<p style="color: #8b7355;">📍 ${wedding.venue}</p>` : ""}
          ${mapLink}
          <p style="color: #8b7355;">🪑 Bàn: <strong style="color: #b8860b;">${tableName}</strong></p>
          <hr style="border: none; border-top: 1px solid #c9a96e40; margin: 20px 0;" />
          <p style="color: #8b7355; font-size: 13px;">Thiệp mời của bạn:</p>
          <img src="cid:invitation-image" alt="Thiệp mời cưới" style="width: 100%; max-width: 500px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);" />
          <p style="color: #8b735580; font-size: 12px; margin-top: 20px;">
            Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi ❤️
          </p>
        </div>
      `,
      attachments: [
        {
          filename: `thiep-moi-${guest.name.replace(/\s+/g, "-")}.png`,
          content: imageBuffer,
          cid: "invitation-image",
          contentType: "image/png",
        },
      ],
    });

    console.log("Email sent:", info.messageId);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Send invitation error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
