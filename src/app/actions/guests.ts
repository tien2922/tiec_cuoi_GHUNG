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

  const { error } = await supabase.from("weddings").insert({
    couple_id: user.id,
    groom_name: groomName,
    bride_name: brideName,
    wedding_date: weddingDate || null,
    venue: venue || null,
  });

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

  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;
  const dietaryNote = formData.get("dietaryNote") as string;
  const rsvpStatus = (formData.get("rsvpStatus") as string) || "pending";

  const { error } = await supabase.from("guests").insert({
    wedding_id: wedding.id,
    name,
    phone: phone || null,
    dietary_note: dietaryNote || null,
    rsvp_status: rsvpStatus,
  });

  if (error) return { error: error.message };

  revalidatePath("/couple/guests");
  return { success: true };
}

// ── Update a guest ──────────────────────────────────────────
export async function updateGuest(guestId: string, formData: FormData) {
  const supabase = await createClient();

  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;
  const dietaryNote = formData.get("dietaryNote") as string;
  const rsvpStatus = formData.get("rsvpStatus") as string;

  const { error } = await supabase
    .from("guests")
    .update({
      name,
      phone: phone || null,
      dietary_note: dietaryNote || null,
      rsvp_status: rsvpStatus,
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
