"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCouncil } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, type Category } from "@/lib/types";

// ---------------------------------------------------------------------
// Create activity
// ---------------------------------------------------------------------

export type CreateActivityState = { error: string | null };

export async function createActivity(
  _prev: CreateActivityState,
  formData: FormData
): Promise<CreateActivityState> {
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "") as Category;
  const points = Number(formData.get("points"));

  if (!name) return { error: "Please enter an activity name." };
  if (!CATEGORIES.some((c) => c.value === category)) return { error: "Please choose a merit category." };
  if (!Number.isInteger(points) || points <= 0) return { error: "Merit points must be a whole number above 0." };

  const { supabase, profile } = await requireCouncil();

  const { data, error } = await supabase
    .from("activities")
    .insert({ name, category, points, created_by: profile.id })
    .select("id")
    .single();

  if (error) return { error: error.message };

  revalidatePath("/council");
  redirect(`/council/activities/${data.id}`);
}

// ---------------------------------------------------------------------
// Award merit to one matric number
// ---------------------------------------------------------------------

// "outcome" is a stable machine-readable value (also rendered as data-outcome)
// so automation like the Selenium bot doesn't have to parse the message text.
export type KeyInOutcome = "awarded" | "duplicate" | "not_found" | "invalid" | "error";

export type KeyInState = {
  seq: number; // increases on every submit, so a repeated identical result is still detectable
  outcome: KeyInOutcome | null;
  message: string;
};

export async function awardMerit(
  activityId: number,
  prev: KeyInState,
  formData: FormData
): Promise<KeyInState> {
  const seq = prev.seq + 1;
  const matric = String(formData.get("matricNumber") ?? "").trim();

  if (!matric) {
    return { seq, outcome: "invalid", message: "Please enter a matric number." };
  }

  const supabase = await createClient();

  // Check the council role and look up the student at the same time.
  const [{ profile }, { data: student }] = await Promise.all([
    requireCouncil(),
    supabase.from("profiles").select("id, full_name").eq("matric_no", matric).maybeSingle(),
  ]);

  if (!student) {
    return { seq, outcome: "not_found", message: `No student found with matric number ${matric}.` };
  }

  const { error } = await supabase
    .from("merits")
    .insert({ activity_id: activityId, student_id: student.id, awarded_by: profile.id });

  // 23505 = unique constraint violation -> this student already has this merit.
  if (error?.code === "23505") {
    return {
      seq,
      outcome: "duplicate",
      message: `${student.full_name} (${matric}) has already received merit for this activity.`,
    };
  }
  if (error) {
    return { seq, outcome: "error", message: error.message };
  }

  revalidatePath(`/council/activities/${activityId}`);
  return { seq, outcome: "awarded", message: `Merit awarded to ${student.full_name} (${matric}).` };
}
