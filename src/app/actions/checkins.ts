"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function checkInGuest(guestId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Get guest + wedding info
  const { data: guest } = await supabase
    .from("guests")
    .select("*, weddings(id, couple_id)")
    .eq("id", guestId)
    .single();

  if (!guest) return { error: "Guest not found" };

  // Mark as checked in
  await supabase.from("guests").update({
    checked_in: true,
    checked_in_at: new Date().toISOString(),
  }).eq("id", guestId);

  // Log check-in
  await supabase.from("check_ins").insert({
    guest_id: guestId,
    wedding_id: guest.wedding_id,
  });

  revalidatePath("/couple/checkin");
  return { success: true, guest };
}

export async function getCheckInStats() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: wedding } = await supabase
    .from("weddings").select("id").eq("couple_id", user.id).single();
  if (!wedding) return null;

  const { data: guests } = await supabase
    .from("guests")
    .select("id, name, checked_in, checked_in_at, phone, rsvp_status, guest_seatings(table_id, tables(table_name))")
    .eq("wedding_id", wedding.id)
    .order("checked_in_at", { ascending: false });

  const total = guests?.length || 0;
  const checkedIn = guests?.filter(g => g.checked_in).length || 0;

  return { total, checkedIn, guests: guests || [], weddingId: wedding.id };
}

export async function lookupGuestByQR(qrData: string) {
  const supabase = await createClient();
  try {
    const parsed = JSON.parse(qrData);
    const guestId = parsed.guestId;
    if (!guestId) return { error: "Invalid QR code" };

    const { data: guest } = await supabase
      .from("guests")
      .select("*, guest_seatings(table_id, tables(table_name))")
      .eq("id", guestId)
      .single();

    if (!guest) return { error: "Guest not found" };
    return { guest };
  } catch {
    return { error: "Invalid QR format" };
  }
}
