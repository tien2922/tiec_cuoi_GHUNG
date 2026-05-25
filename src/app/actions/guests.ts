"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// ── Get current user's wedding ──────────────────────────────
export async function getMyWedding() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: wedding } = await supabase
    .from("weddings")
    .select("*")
    .eq("couple_id", user.id)
    .single();

  return wedding;
}

// ── Create a wedding ────────────────────────────────────────
export async function createWedding(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const groomName = formData.get("groomName") as string;
  const brideName = formData.get("brideName") as string;
  const weddingDate = formData.get("weddingDate") as string;
  const venue = formData.get("venue") as string;
  const venueMapUrl = formData.get("venueMapUrl") as string;

  const { error } = await supabase.from("weddings").insert({
    couple_id: user.id,
    groom_name: groomName,
    bride_name: brideName,
    wedding_date: weddingDate || null,
    venue: venue || null,
    venue_map_url: venueMapUrl || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/couple/dashboard");
  return { success: true };
}

// ── Update wedding ──────────────────────────────────────────
export async function updateWedding(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("weddings")
    .update({
      groom_name: formData.get("groomName") as string,
      bride_name: formData.get("brideName") as string,
      wedding_date: (formData.get("weddingDate") as string) || null,
      venue: (formData.get("venue") as string) || null,
      venue_map_url: (formData.get("venueMapUrl") as string) || null,
    })
    .eq("couple_id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/couple/dashboard");
  return { success: true };
}

// ── Get all guests for current user's wedding ───────────────
export async function getGuests() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: wedding } = await supabase
    .from("weddings")
    .select("id")
    .eq("couple_id", user.id)
    .single();
  if (!wedding) return [];

  const { data: guests } = await supabase
    .from("guests")
    .select("*, guest_seatings(table_id, tables(table_name))")
    .eq("wedding_id", wedding.id)
    .order("created_at", { ascending: false });

  return guests || [];
}

// ── Create a guest ──────────────────────────────────────────
export async function createGuest(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: wedding } = await supabase
    .from("weddings")
    .select("id")
    .eq("couple_id", user.id)
    .single();
  if (!wedding) return { error: "No wedding found" };

  const { error } = await supabase.from("guests").insert({
    wedding_id: wedding.id,
    name: formData.get("name") as string,
    phone: (formData.get("phone") as string) || null,
    email: (formData.get("email") as string) || null,
    dietary_note: (formData.get("dietaryNote") as string) || null,
    rsvp_status: (formData.get("rsvpStatus") as string) || "pending",
  });

  if (error) return { error: error.message };
  revalidatePath("/couple/guests");
  return { success: true };
}

// ── Update a guest ──────────────────────────────────────────
export async function updateGuest(guestId: string, formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("guests")
    .update({
      name: formData.get("name") as string,
      phone: (formData.get("phone") as string) || null,
      email: (formData.get("email") as string) || null,
      dietary_note: (formData.get("dietaryNote") as string) || null,
      rsvp_status: formData.get("rsvpStatus") as string,
    })
    .eq("id", guestId);

  if (error) return { error: error.message };
  revalidatePath("/couple/guests");
  return { success: true };
}

// ── Delete a guest ──────────────────────────────────────────
export async function deleteGuest(guestId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("guests").delete().eq("id", guestId);
  if (error) return { error: error.message };
  revalidatePath("/couple/guests");
  return { success: true };
}

// ── Get guest with full wedding info (for invitation) ───────
export async function getGuestForInvitation(guestId: string) {
  const supabase = await createClient();

  const { data: guest } = await supabase
    .from("guests")
    .select("*, guest_seatings(table_id, tables(table_name)), weddings(groom_name, bride_name, wedding_date, venue, venue_map_url)")
    .eq("id", guestId)
    .single();

  return guest;
}
