"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getTimelineEvents() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: wedding } = await supabase
    .from("weddings").select("id").eq("couple_id", user.id).single();
  if (!wedding) return [];

  const { data } = await supabase
    .from("timeline_events")
    .select("*")
    .eq("wedding_id", wedding.id)
    .order("event_time", { ascending: true });

  return data || [];
}

export async function createTimelineEvent(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data: wedding } = await supabase
    .from("weddings").select("id").eq("couple_id", user.id).single();
  if (!wedding) return { error: "No wedding found" };

  const { error } = await supabase.from("timeline_events").insert({
    wedding_id: wedding.id,
    event_time: formData.get("eventTime") as string,
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || null,
    status: (formData.get("status") as string) || "pending",
    assigned_to: (formData.get("assignedTo") as string) || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/couple/timeline");
  return { success: true };
}

export async function updateTimelineEvent(id: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("timeline_events").update({
    event_time: formData.get("eventTime") as string,
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || null,
    status: formData.get("status") as string,
    assigned_to: (formData.get("assignedTo") as string) || null,
  }).eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/couple/timeline");
  return { success: true };
}

export async function deleteTimelineEvent(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("timeline_events").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/couple/timeline");
  return { success: true };
}

export async function updateEventStatus(id: string, status: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("timeline_events").update({ status }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/couple/timeline");
  return { success: true };
}
