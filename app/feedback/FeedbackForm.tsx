"use client";

import { startTransition, useActionState, useEffect } from "react";
import Link from "next/link";
import { track } from "@/lib/track";
import { sendFeedback, type FeedbackState } from "./actions";

export default function FeedbackForm({ from }: { from: string | null }) {
  const [state, action, pending] = useActionState<FeedbackState, FormData>(sendFeedback, { ok: false });
  const fe = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) track("feedback_sent", { page: from ?? "" });
  }, [state.ok, from]);

  if (state.ok) {
    return (
      <div className="notice ok" role="status">
        <p style={{ marginTop: 0 }}>
          <strong>Thank you.</strong> It&rsquo;s been read by a person, or will be soon. If you left an email, you may
          hear back.
        </p>
        <Link href={from ?? "/"}>{from ? "Back to where you were" : "Back to all receipts"}</Link>
      </div>
    );
  }

  return (
    <form
      action={action}
      // React resets a form after its action runs, which wiped every field when validation failed.
      // Submitting from here keeps what people typed; without JavaScript the action still posts.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="form feedback-form"
      noValidate
    >
      {state.error && (
        <div className="notice error" role="alert">
          {state.error}
        </div>
      )}
      <input type="hidden" name="page" value={from ?? ""} />
      <div className="field">
        <label htmlFor="message">What&rsquo;s on your mind? *</label>
        <p className="hint" id="message-hint">
          Something confusing, missing or wrong. Whether you&rsquo;d use this, and what would stop you. Criticism is
          more useful than praise.
        </p>
        <textarea
          id="message"
          name="message"
          required
          minLength={3}
          maxLength={4000}
          aria-describedby="message-hint"
          aria-invalid={fe.message ? true : undefined}
        />
        {fe.message && (
          <p className="hint field-error" role="alert">
            {fe.message}
          </p>
        )}
      </div>
      <div className="field">
        <label htmlFor="email">Email (optional)</label>
        <p className="hint" id="email-hint">
          Only if you&rsquo;d like a reply. It&rsquo;s never shown on the site.
        </p>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          aria-describedby="email-hint"
          aria-invalid={fe.email ? true : undefined}
        />
        {fe.email && (
          <p className="hint field-error" role="alert">
            {fe.email}
          </p>
        )}
      </div>
      <div className="hp" aria-hidden="true">
        <label>
          Website <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {from && <p className="hint">Sent from {from}, so we know what you were looking at.</p>}
      <div>
        <button className="btn" type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send feedback"}
        </button>
      </div>
    </form>
  );
}
