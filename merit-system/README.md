# Student Merit System

Next.js + Supabase website, deployed on Vercel.

- **Regular student**: logs in with matric number + password and sees their College, University and National merit (activity name + points) and the total.
- **Student council**: sees the same dashboard, plus **Merit Key-In**: create an activity (name, category, points), then key in matric numbers one by one.
- A student can never receive the same activity twice. The database enforces this, so it holds no matter how the merit is submitted.

## 1. Create the Supabase project

1. Create a free project at https://supabase.com.
2. Go to **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
3. Go to **Project Settings → API** and copy the Project URL, the `anon` key and the `service_role` key.

## 2. Run locally

```bash
cp .env.example .env.local    # then paste in the 3 values
npm install
npm run seed                  # creates dummy users, activities and merits
npm run dev                   # http://localhost:3000
```

`npm run seed` **resets** the demo data each time you run it.

### Dummy accounts (password for all: `password123`)

| Matric | Name           | Role            |
|--------|----------------|-----------------|
| 222301 | Aisyah Rahman  | Student council |
| 222302 | Daniel Lim     | Student council |
| 222310 | Abu            | Student         |
| 222315 | Ahmad          | Student         |
| 222316 | Siti           | Student         |
| 222317 | Ali            | Student         |
| 222318 | Farah          | Student         |

## 3. Deploy to Vercel

1. Push this repo to GitHub.
2. On Vercel, click **Add New → Project** and import the repo.
3. If this folder is not the repo root, set **Root Directory** to `merit-system`.
4. Add the environment variables `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   **Do not** add `SUPABASE_SERVICE_ROLE_KEY` to Vercel.
5. Click **Deploy**.

## Element IDs (for automation)

| Page | IDs |
|------|-----|
| `/login` | `matric`, `password`, `loginButton`, `loginError` |
| `/dashboard` | `totalMerit`, `collegeMerit`, `universityMerit`, `nationalMerit` |
| `/council` | `activityName`, `category`, `points`, `createActivityButton`, `activityTable` |
| `/council/activities/[id]` | `activityName`, `activityPoints`, `matricNumber`, `submitButton`, `result`, `recipientTable` |

After each key-in submit, `#result` gets a new `data-seq` number and a `data-outcome` value:
`awarded`, `duplicate`, `not_found`, `invalid` or `error`.
