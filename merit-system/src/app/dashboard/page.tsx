import Header from "@/components/header";
import { requireUser } from "@/lib/auth";
import { CATEGORIES, type Activity } from "@/lib/types";

type MeritRow = {
  id: number;
  created_at: string;
  activity: Pick<Activity, "name" | "category" | "points">;
};

export default async function DashboardPage() {
  const { supabase, profile } = await requireUser();

  const { data, error } = await supabase
    .from("merits")
    .select("id, created_at, activity:activities(name, category, points)")
    .eq("student_id", profile.id)
    .order("created_at", { ascending: false })
    .returns<MeritRow[]>();

  if (error) throw new Error(error.message);
  const merits = data ?? [];

  const total = merits.reduce((sum, m) => sum + m.activity.points, 0);

  return (
    <>
      <Header profile={profile} />

      <main className="container">
        <div className="card total-card">
          <div className="muted">Total Merit</div>
          <div id="totalMerit" className="total-number">{total}</div>
          <div className="muted small">points from {merits.length} activities</div>
        </div>

        <div className="category-grid">
          {CATEGORIES.map((category) => {
            const items = merits.filter((m) => m.activity.category === category.value);
            const subtotal = items.reduce((sum, m) => sum + m.activity.points, 0);

            return (
              <section key={category.value} id={`${category.value}Merit`} className={`card category ${category.value}`}>
                <div className="category-head">
                  <h2>{category.label}</h2>
                  <span className="subtotal">{subtotal} pts</span>
                </div>

                {items.length === 0 ? (
                  <p className="muted small">No merit yet.</p>
                ) : (
                  <ul className="merit-list">
                    {items.map((m) => (
                      <li key={m.id}>
                        <span>{m.activity.name}</span>
                        <span className="points">{m.activity.points} pts</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      </main>
    </>
  );
}
