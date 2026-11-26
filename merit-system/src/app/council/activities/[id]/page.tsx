import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/header";
import { requireCouncil } from "@/lib/auth";
import { categoryLabel, type Activity } from "@/lib/types";
import KeyInForm from "./key-in-form";

type RecipientRow = {
  id: number;
  created_at: string;
  student: { matric_no: string; full_name: string };
};

export default async function ActivityKeyInPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const activityId = Number(id);
  if (!Number.isInteger(activityId)) notFound();

  const { supabase, profile } = await requireCouncil();

  // Load the activity and its recipients at the same time.
  const [{ data: activity }, { data, error }] = await Promise.all([
    supabase
      .from("activities")
      .select("id, name, category, points, created_at")
      .eq("id", activityId)
      .maybeSingle<Activity>(),
    // merits has two links to profiles (student_id and awarded_by), so name the one we want.
    supabase
      .from("merits")
      .select("id, created_at, student:profiles!merits_student_id_fkey(matric_no, full_name)")
      .eq("activity_id", activityId)
      .order("created_at", { ascending: false })
      .returns<RecipientRow[]>(),
  ]);

  if (!activity) notFound();
  if (error) throw new Error(error.message);
  const recipients = data ?? [];

  return (
    <>
      <Header profile={profile} />

      <main className="container">
        <p>
          <Link href="/council">← All activities</Link>
        </p>

        <div className="card">
          <span className={`tag ${activity.category}`}>{categoryLabel(activity.category)}</span>
          <h1 id="activityName" data-activity-id={activity.id}>
            {activity.name}
          </h1>
          <p className="muted">
            <strong id="activityPoints">{activity.points}</strong> merit points per student
          </p>

          <KeyInForm activityId={activity.id} />
        </div>

        <div className="card">
          <h2>
            Students Awarded (<span id="recipientCount">{recipients.length}</span>)
          </h2>

          {recipients.length === 0 ? (
            <p className="muted">No students yet.</p>
          ) : (
            <div className="table-wrap">
              <table id="recipientTable">
                <thead>
                  <tr>
                    <th>Matric Number</th>
                    <th>Name</th>
                    <th>Awarded At</th>
                  </tr>
                </thead>
                <tbody>
                  {recipients.map((r) => (
                    <tr key={r.id}>
                      <td>{r.student.matric_no}</td>
                      <td>{r.student.full_name}</td>
                      <td>{new Date(r.created_at).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur" })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
