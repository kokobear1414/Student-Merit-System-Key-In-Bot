"use client";

import { useActionState, useEffect, useRef } from "react";
import { awardMerit, type KeyInState } from "../../actions";

const initialState: KeyInState = { seq: 0, outcome: null, message: "" };

export default function KeyInForm({ activityId }: { activityId: number }) {
  const [state, formAction, pending] = useActionState(awardMerit.bind(null, activityId), initialState);
  const inputRef = useRef<HTMLInputElement>(null);

  // Put the cursor back in the box after each submit, ready for the next matric number.
  useEffect(() => {
    if (state.seq > 0) inputRef.current?.focus();
  }, [state.seq]);

  const isSuccess = state.outcome === "awarded";

  return (
    <form action={formAction}>
      <label htmlFor="matricNumber">Matric Number</label>
      <div className="key-in-row">
        <input
          ref={inputRef}
          id="matricNumber"
          name="matricNumber"
          type="text"
          placeholder="Example: 222310"
          autoComplete="off"
          autoFocus
        />
        <button id="submitButton" type="submit" disabled={pending}>
          {pending ? "Submitting..." : "Submit"}
        </button>
      </div>

      {/* Always rendered so automation can watch data-seq change after each submit. */}
      <div
        id="result"
        className={`alert ${isSuccess ? "success" : "error"}`}
        data-seq={state.seq}
        data-outcome={state.outcome ?? ""}
        hidden={state.seq === 0}
        role="status"
      >
        {state.message}
      </div>
    </form>
  );
}
