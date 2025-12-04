import { supabase } from "@/lib/supabaseClient";

export type CurrentBureau = {
  id: string;
  name: string;
  commission_percent: number | null;
};

export async function getCurrentBureau(): Promise<CurrentBureau | null> {
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) return null;

  const userId = authData.user.id;

  // Find bureau_id for brugeren
  const { data: mapping, error: mapError } = await supabase
    .from("bureau_users")
    .select("bureau_id")
    .eq("user_id", userId)
    .single();

  if (mapError || !mapping) return null;

  const { data: bureau, error: bureauError } = await supabase
    .from("bureaus")
    .select("id, name, commission_percent")
    .eq("id", mapping.bureau_id)
    .single();

  if (bureauError || !bureau) return null;

  return {
    id: bureau.id,
    name: bureau.name,
    commission_percent: bureau.commission_percent,
  };
}
