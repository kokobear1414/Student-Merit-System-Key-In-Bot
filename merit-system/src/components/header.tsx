import Link from "next/link";
import { logout } from "@/app/actions";
import type { Profile } from "@/lib/types";

export default function Header({ profile }: { profile: Profile }) {
  const isCouncil = profile.role === "council";

  return (
    <header className="header">
      <div className="header-inner">
        <div>
          <strong>Merit System</strong>
          <div className="muted small">
            {profile.full_name} · {profile.matric_no}{" "}
            <span className={`badge ${profile.role}`}>
              {isCouncil ? "Student Council" : "Student"}
            </span>
          </div>
        </div>

        <nav className="nav">
          <Link href="/dashboard">My Merit</Link>
          {isCouncil && <Link href="/council">Merit Key-In</Link>}
          <form action={logout}>
            <button id="logoutButton" type="submit" className="link-button">
              Log Out
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
