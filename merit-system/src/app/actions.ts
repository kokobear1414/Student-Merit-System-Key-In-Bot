"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { matricToEmail } from "@/lib/matric";

export type LoginState = { error: string | null };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const matric = String(formData.get("matric") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!matric || !password) {
    return { error: "Please enter your matric number and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: matricToEmail(matric),
    password,
  });

  if (error) {
    return { error: "Invalid matric number or password." };
  }

  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
