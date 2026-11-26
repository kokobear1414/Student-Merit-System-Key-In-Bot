"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions";

const initialState: LoginState = { error: null };

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction}>
      <label htmlFor="matric">Matric Number</label>
      <input id="matric" name="matric" type="text" placeholder="Example: 222310" autoComplete="username" required />

      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required />

      <button id="loginButton" type="submit" disabled={pending}>
        {pending ? "Logging in..." : "Log In"}
      </button>

      {state.error && (
        <div id="loginError" className="alert error">
          {state.error}
        </div>
      )}
    </form>
  );
}
