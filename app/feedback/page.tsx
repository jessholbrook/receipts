import type { Metadata } from "next";
import Link from "next/link";
import { shareMeta } from "@/lib/share";
import FeedbackForm from "./FeedbackForm";

export const metadata: Metadata = {
  title: "Send feedback",
  description: "Tell us what's confusing, missing or wrong on Receipts. Read by a person.",
  robots: { index: false },
  ...shareMeta("Send feedback on Receipts", "Tell us what's confusing, missing or wrong. Read by a person."),
};

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { from } = await searchParams;
  // Keep only a path on this site as context.
  const page = from && from.startsWith("/") && !from.startsWith("//") ? from.slice(0, 300) : null;
  return (
    <div className="wrap">
      <div className="prose" style={{ paddingBottom: 12 }}>
        <h1>Send feedback</h1>
        <p>
          Receipts is new, and it gets better from what people tell us. This goes to a person, not a public page. To
          add a case of your own, <Link href="/submit">submit a receipt</Link> instead.
        </p>
      </div>
      <FeedbackForm from={page} />
    </div>
  );
}
