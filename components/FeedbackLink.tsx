"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

// Links to the feedback form, carrying the page the visitor was on as context.
export default function FeedbackLink({ children = "feedback", className }: { children?: React.ReactNode; className?: string }) {
  const path = usePathname();
  const qs = useSearchParams()?.toString();
  const from = path === "/feedback" ? null : `${path}${qs ? `?${qs}` : ""}`;
  return (
    <Link href={from ? `/feedback?from=${encodeURIComponent(from)}` : "/feedback"} className={className}>
      {children}
    </Link>
  );
}
