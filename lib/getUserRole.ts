import { supabase } from "@/lib/supabaseClient";

export async function getUserRole() {
  const { data: auth } = await supabase.auth.getUser();
  const user = auth?.user;

  if (!user) return { role: null, bureau_id: null };

  const { data } = await supabase
    .from("users_settings")
    .select("role, bureau_id")
    .eq("user_id", user.id)
    .single();

  return {
    role: data?.role || null,
    bureau_id: data?.bureau_id || null,
  };
}
 