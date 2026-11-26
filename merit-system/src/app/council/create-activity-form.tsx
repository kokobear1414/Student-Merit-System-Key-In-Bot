"use client";

import { useActionState } from "react";
import { createActivity, type CreateActivityState } from "./actions";
import { CATEGORIES } from "@/lib/types";

const initialState: CreateActivityState = { error: null };

export default function CreateActivityForm() {
  const [state, formAction, pending] = useActionState(createActivity, initialState);

  return (
    <form action={formAction} className="activity-form">
      <div className="field grow">
        <label htmlFor="activityName">Activity Name</label>
        <input id="activityName" name="name" type="text" placeholder="Example: College talk with the head of college" required />
      </div>

      <div className="field">
        <label htmlFor="category">Category</label>
        <select id="category" name="category" defaultValue="college">
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="field narrow">
        <label htmlFor="points">Merit Points</label>
        <input id="points" name="points" type="number" min={1} step={1} defaultValue={2} required />
      </div>

      <button id="createActivityButton" type="submit" disabled={pending}>
        {pending ? "Creating..." : "Create Activity"}
      </button>

      {state.error && <div className="alert error full">{state.error}</div>}
    </form>
  );
}
