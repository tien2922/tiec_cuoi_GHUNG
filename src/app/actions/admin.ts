"use server";

import { createClient } from "@/lib/supabase/server";

export async function getAdminStats() {
  const supabase = await createClient();

  const [{ count: userCount }, { count: weddingCount }, { count: guestCount }, { data: vendors }] = await Promise.all([
    supabase.from("users").select("*", { count: "exact", head: true }),
    supabase.from("weddings").select("*", { count: "exact", head: true }),
    supabase.from("guests").select("*", { count: "exact", head: true }),
    supabase.from("vendors").select("id"),
  ]);

  return {
    users: userCount || 0,
    weddings: weddingCount || 0,
    guests: guestCount || 0,
    vendors: vendors?.length || 0,
  };
}

export async function getAllWeddings() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("weddings")
    .select("*, users(full_name, avatar_url), guests(id), tables(id)")
    .order("created_at", { ascending: false });
  return data || [];
}

export async function getAllVendors() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vendors")
    .select("*, weddings(groom_name, bride_name)")
    .order("created_at", { ascending: false });
  return data || [];
}
