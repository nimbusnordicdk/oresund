"use client";

import { supabase } from "@/lib/supabaseClient";

export async function handleLogout() {
  await supabase.auth.signOut();

  // Hard-redirect til login
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}
