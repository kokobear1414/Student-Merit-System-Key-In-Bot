import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <main className="login-page">
      <div className="card login-card">
        <h1>Student Merit System</h1>
        <p className="muted">Log in with your matric number.</p>
        <LoginForm />
      </div>
    </main>
  );
}
