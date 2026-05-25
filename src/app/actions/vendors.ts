"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getVendors() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("vendors")
    .select("*, weddings(groom_name, bride_name)")
    .eq("created_by", user.id)
    .order("created_at", { ascending: false });

  return data || [];
}

export async function createVendor(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const weddingId = formData.get("weddingId") as string;

  const { error } = await supabase.from("vendors").insert({
    wedding_id: weddingId || null,
    category: formData.get("category") as string || "other",
    name: formData.get("name") as string,
    contact_person: (formData.get("contactPerson") as string) || null,
    phone: (formData.get("phone") as string) || null,
    email: (formData.get("email") as string) || null,
    address: (formData.get("address") as string) || null,
    contract_amount: parseFloat(formData.get("contractAmount") as string) || 0,
    notes: (formData.get("notes") as string) || null,
    created_by: user.id,
  });

  if (error) return { error: error.message };
  revalidatePath("/couple/vendors");
  return { success: true };
}

export async function updateVendor(id: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("vendors").update({
    category: formData.get("category") as string,
    name: formData.get("name") as string,
    contact_person: (formData.get("contactPerson") as string) || null,
    phone: (formData.get("phone") as string) || null,
    email: (formData.get("email") as string) || null,
    address: (formData.get("address") as string) || null,
    contract_amount: parseFloat(formData.get("contractAmount") as string) || 0,
    notes: (formData.get("notes") as string) || null,
  }).eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/couple/vendors");
  return { success: true };
}

export async function deleteVendor(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("vendors").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/couple/vendors");
  return { success: true };
}
