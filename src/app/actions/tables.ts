"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// ── Get all tables for current user's wedding ───────────────
export async function getTables() {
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

  const { data: tables } = await supabase
    .from("tables")
    .select("*, guest_seatings(guest_id, guests(id, name))")
    .eq("wedding_id", wedding.id)
    .order("table_name", { ascending: true });

  return tables || [];
}

// ── Create a table ──────────────────────────────────────────
export async function createTable(formData: FormData) {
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

  const tableName = formData.get("tableName") as string;
  const capacity = parseInt(formData.get("capacity") as string) || 10;

  const { error } = await supabase.from("tables").insert({
    wedding_id: wedding.id,
    table_name: tableName,
    capacity,
  });

  if (error) return { error: error.message };

  revalidatePath("/couple/tables");
  return { success: true };
}

// ── Update a table ──────────────────────────────────────────
export async function updateTable(tableId: string, formData: FormData) {
  const supabase = await createClient();

  const tableName = formData.get("tableName") as string;
  const capacity = parseInt(formData.get("capacity") as string) || 10;

  const { error } = await supabase
    .from("tables")
    .update({ table_name: tableName, capacity })
    .eq("id", tableId);

  if (error) return { error: error.message };

  revalidatePath("/couple/tables");
  return { success: true };
}

// ── Delete a table ──────────────────────────────────────────
export async function deleteTable(tableId: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("tables").delete().eq("id", tableId);

  if (error) return { error: error.message };

  revalidatePath("/couple/tables");
  return { success: true };
}

// ── Assign guest to table ───────────────────────────────────
export async function assignGuestToTable(guestId: string, tableId: string) {
  const supabase = await createClient();

  // Remove existing seating first
  await supabase.from("guest_seatings").delete().eq("guest_id", guestId);

  // Assign to new table
  const { error } = await supabase.from("guest_seatings").insert({
    guest_id: guestId,
    table_id: tableId,
  });

  if (error) return { error: error.message };

  revalidatePath("/couple/tables");
  revalidatePath("/couple/guests");
  return { success: true };
}

// ── Remove guest from table ─────────────────────────────────
export async function removeGuestFromTable(guestId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("guest_seatings")
    .delete()
    .eq("guest_id", guestId);

  if (error) return { error: error.message };

  revalidatePath("/couple/tables");
  revalidatePath("/couple/guests");
  return { success: true };
}
