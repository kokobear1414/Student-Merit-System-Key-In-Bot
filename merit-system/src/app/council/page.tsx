import Link from "next/link";
import Header from "@/components/header";
import { requireCouncil } from "@/lib/auth";
import { categoryLabel, type Activity } from "@/lib/types";
import CreateActivityForm from "./create-activity-form";

type ActivityRow = Activity & { merits: { count: number }[] };

export default async function CouncilPage() {
  const { supabase, profile } = await requireCouncil();

  const { data, error } = await supabase
    .from("activities")
    .select("id, name, category, points, created_at, merits(count)")
    .order("created_at", { ascending: false })
    .returns<ActivityRow[]>();

  if (error) throw new Error(error.message);
  const activities = data ?? [];

  return (
    <>
      <Header profile={profile} />

      <main className="container">
        <div className="card">
          <h1>Merit Key-In</h1>
          <p className="muted">Create an activity, then key in the matric numbers of students who joined it.</p>
          <CreateActivityForm />
        </div>

        <div className="card">
          <h2>Activities</h2>

          {activities.length === 0 ? (
            <p className="muted">No activities yet.</p>
          ) : (
            <div className="table-wrap">
              <table id="activityTable">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Activity</th>
                    <th>Category</th>
                    <th>Points</th>
                    <th>Students</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map((a) => (
                    <tr key={a.id}>
                      <td>{a.id}</td>
                      <td>{a.name}</td>
                      <td>
                        <span className={`tag ${a.category}`}>{categoryLabel(a.category)}</span>
                      </td>
                      <td>{a.points}</td>
                      <td>{a.merits[0]?.count ?? 0}</td>
                      <td>
                        <Link href={`/council/activities/${a.id}`}>Key in →</Link>
                      </td>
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
