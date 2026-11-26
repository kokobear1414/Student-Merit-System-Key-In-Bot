// Fills the database with dummy users, activities and merits.
//
//   npm run seed
//
// WARNING: this RESETS the demo data. It deletes every activity and merit,
// and every user whose login email ends with the dummy domain below.

import { createClient } from "@supabase/supabase-js";

const EMAIL_DOMAIN = "merit.example.com"; // must match src/lib/matric.ts
const PASSWORD = "password123";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

// The service role key bypasses Row Level Security - only ever use it in scripts like this.
const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const users = [
  { matric: "222301", name: "Aisyah Rahman", role: "council" },
  { matric: "222302", name: "Daniel Lim", role: "council" },
  { matric: "222310", name: "Abu", role: "student" },
  { matric: "222315", name: "Ahmad", role: "student" },
  { matric: "222316", name: "Siti", role: "student" },
  { matric: "222317", name: "Ali", role: "student" },
  { matric: "222318", name: "Farah", role: "student" },
];

const activities = [
  { key: "talk", name: "College talk with the head of college", category: "college", points: 2 },
  { key: "gotong", name: "College gotong-royong", category: "college", points: 3 },
  { key: "dinner", name: "College annual dinner committee", category: "college", points: 4 },
  { key: "sports", name: "University sports carnival", category: "university", points: 5 },
  { key: "leadership", name: "University leadership workshop", category: "university", points: 4 },
  { key: "debate", name: "National debate competition", category: "national", points: 10 },
  { key: "volunteer", name: "National volunteer programme", category: "national", points: 8 },
];

// Which student already received which activity.
const merits = {
  "222310": ["talk", "gotong", "sports", "debate"],
  "222315": ["talk", "leadership"],
  "222316": ["gotong", "dinner", "sports", "volunteer"],
  "222317": ["talk"],
  "222318": ["talk", "gotong", "dinner", "sports", "leadership", "debate", "volunteer"],
  "222301": ["talk", "leadership"],
};

function check(error, step) {
  if (error) {
    console.error(`Failed: ${step}\n`, error);
    process.exit(1);
  }
}

async function main() {
  console.log("1/4 Removing old demo data...");
  check((await supabase.from("merits").delete().gte("id", 0)).error, "delete merits");
  check((await supabase.from("activities").delete().gte("id", 0)).error, "delete activities");

  const { data: list, error: listError } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  check(listError, "list users");
  for (const user of list.users.filter((u) => u.email?.endsWith(`@${EMAIL_DOMAIN}`))) {
    check((await supabase.auth.admin.deleteUser(user.id)).error, `delete user ${user.email}`);
  }

  console.log("2/4 Creating users...");
  const idByMatric = {};
  for (const u of users) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: `${u.matric}@${EMAIL_DOMAIN}`,
      password: PASSWORD,
      email_confirm: true,
    });
    check(error, `create user ${u.matric}`);
    idByMatric[u.matric] = data.user.id;
  }

  const { error: profileError } = await supabase.from("profiles").insert(
    users.map((u) => ({ id: idByMatric[u.matric], matric_no: u.matric, full_name: u.name, role: u.role }))
  );
  check(profileError, "insert profiles");

  console.log("3/4 Creating activities...");
  const councilId = idByMatric["222301"];
  const { data: createdActivities, error: activityError } = await supabase
    .from("activities")
    .insert(activities.map(({ key, ...a }) => ({ ...a, created_by: councilId })))
    .select("id, name");
  check(activityError, "insert activities");

  const activityIdByKey = {};
  for (const a of activities) {
    activityIdByKey[a.key] = createdActivities.find((c) => c.name === a.name).id;
  }

  console.log("4/4 Awarding merits...");
  const meritRows = Object.entries(merits).flatMap(([matric, keys]) =>
    keys.map((key) => ({
      activity_id: activityIdByKey[key],
      student_id: idByMatric[matric],
      awarded_by: councilId,
    }))
  );
  check((await supabase.from("merits").insert(meritRows)).error, "insert merits");

  console.log("\nDone! Every account uses password:", PASSWORD);
  console.table(users.map((u) => ({ matric: u.matric, name: u.name, role: u.role })));
  console.table(createdActivities);
}

main();
