import { supabase } from "./supabaseClient";

export async function getHistory(userId: string) {
  const { data, error } = await supabase
    .from("generations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.log("History fetch error:", error);
    return [];
  }

  return data;
}   