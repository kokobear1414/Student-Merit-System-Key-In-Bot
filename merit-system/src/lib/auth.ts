import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

// Returns the logged-in user's profile, or sends them to /login.
// cache() makes it run at most once per request, even if called from several places.
export const requireUser = cache(async () => {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;
  if (!userId) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, matric_no, full_name, role")
    .eq("id", userId)
    .single<Profile>();

  if (!profile) {
    throw new Error("Your account has no profile. Ask an admin to set it up.");
  }

  return { supabase, profile };
});

// Same as requireUser, but only lets student council members through.
export async function requireCouncil() {
  const result = await requireUser();
  if (result.profile.role !== "council") redirect("/dashboard");
  return result;
}
