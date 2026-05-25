import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { guestId } = await request.json();

    const supabase = await createClient();

    // Fetch guest with wedding info
    const { data: guest } = await supabase
      .from("guests")
      .select(
        "*, guest_seatings(table_id, tables(table_name)), weddings(groom_name, bride_name, wedding_date, venue, venue_map_url)"
      )
      .eq("id", guestId)
      .single();

    if (!guest) {
      return NextResponse.json({ error: "Guest not found" }, { status: 404 });
    }

    if (!guest.email) {
      return NextResponse.json(
        { error: "Guest has no email" },
        { status: 400 }
      );
    }

    const wedding = (guest as any).weddings;
    const tableName =
      (guest as any).guest_seatings?.[0]?.tables?.table_name || "Chưa xếp";

    // Generate invitation image by calling our own API
    const baseUrl =
      process.env.NEXT_PUBLIC_VERCEL_URL
        ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
        : process.env.VERCEL_URL
          ? `https://${process.env.VERCEL_URL}`
          : "http://localhost:3000";

    const imageResponse = await fetch(
      `${baseUrl}/api/invitation/${guestId}`,
      { cache: "no-store" }
    );

    if (!imageResponse.ok) {
      return NextResponse.json(
        { error: "Failed to generate invitation image" },
        { status: 500 }
      );
    }

    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());

    const weddingDate = wedding?.wedding_date
      ? new Date(wedding.wedding_date).toLocaleDateString("vi-VN", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "";

    const mapLink = wedding?.venue_map_url
      ? `<p>📍 <a href="${wedding.venue_map_url}" style="color:#b8860b;">Xem bản đồ địa điểm</a></p>`
      : "";

    // Send email with Resend
    const { data, error } = await resend.emails.send({
      from: "Wedding Manager <onboarding@resend.dev>",
      to: guest.email,
      subject: `💍 Thiệp mời cưới - ${wedding?.groom_name || ""} & ${wedding?.bride_name || ""}`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; text-align: center; padding: 20px;">
          <p style="color: #8b7355; font-size: 14px;">Kính gửi <strong>${guest.name}</strong>,</p>
          <p style="color: #2c2420; font-size: 16px;">
            Chúng tôi trân trọng kính mời bạn đến dự lễ cưới của
            <strong style="color: #b8860b;"> ${wedding?.groom_name || ""} & ${wedding?.bride_name || ""}</strong>
          </p>
          ${weddingDate ? `<p style="color: #2c2420;">📅 ${weddingDate}</p>` : ""}
          ${wedding?.venue ? `<p style="color: #8b7355;">📍 ${wedding.venue}</p>` : ""}
          ${mapLink}
          <p style="color: #8b7355;">🪑 Bàn: <strong style="color: #b8860b;">${tableName}</strong></p>
          <hr style="border: none; border-top: 1px solid #c9a96e40; margin: 20px 0;" />
          <p style="color: #8b7355; font-size: 13px;">Thiệp mời của bạn được đính kèm bên dưới:</p>
          <img src="cid:invitation" alt="Thiệp mời cưới" style="width: 100%; max-width: 500px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);" />
          <p style="color: #8b735580; font-size: 12px; margin-top: 20px;">
            Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi ❤️
          </p>
        </div>
      `,
      attachments: [
        {
          filename: `thiep-moi-${guest.name.replace(/\s+/g, "-")}.png`,
          content: imageBuffer,
          contentType: "image/png",
        },
      ],
      headers: {
        "X-Entity-Ref-ID": guestId,
      },
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, emailId: data?.id });
  } catch (err: any) {
    console.error("Send invitation error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
