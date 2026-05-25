"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getBudgetItems() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: wedding } = await supabase
    .from("weddings").select("id").eq("couple_id", user.id).single();
  if (!wedding) return [];

  const { data } = await supabase
    .from("budget_items")
    .select("*")
    .eq("wedding_id", wedding.id)
    .order("created_at", { ascending: false });

  return data || [];
}

export async function createBudgetItem(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: wedding } = await supabase
    .from("weddings").select("id").eq("couple_id", user.id).single();
  if (!wedding) return { error: "No wedding found" };

  const { error } = await supabase.from("budget_items").insert({
    wedding_id: wedding.id,
    category: formData.get("category") as string || "other",
    item_name: formData.get("itemName") as string,
    estimated_cost: parseFloat(formData.get("estimatedCost") as string) || 0,
    actual_cost: parseFloat(formData.get("actualCost") as string) || 0,
    paid: formData.get("paid") === "true",
    due_date: (formData.get("dueDate") as string) || null,
    notes: (formData.get("notes") as string) || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/couple/budget");
  return { success: true };
}

export async function updateBudgetItem(id: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("budget_items").update({
    category: formData.get("category") as string,
    item_name: formData.get("itemName") as string,
    estimated_cost: parseFloat(formData.get("estimatedCost") as string) || 0,
    actual_cost: parseFloat(formData.get("actualCost") as string) || 0,
    paid: formData.get("paid") === "true",
    due_date: (formData.get("dueDate") as string) || null,
    notes: (formData.get("notes") as string) || null,
  }).eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/couple/budget");
  return { success: true };
}

export async function deleteBudgetItem(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("budget_items").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/couple/budget");
  return { success: true };
}
