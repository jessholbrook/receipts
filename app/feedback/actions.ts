"use server";

import { supabase } from "@/lib/supabase";

export type FeedbackState = { ok: boolean; error?: string; fieldErrors?: Record<string, string> };

const str = (fd: FormData, k: string, max: number) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
};

// Only a path on this site is kept as context, never a full URL someone typed in.
function safePage(raw: string): string | null {
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw.slice(0, 300);
}

export async function sendFeedback(_prev: FeedbackState, fd: FormData): Promise<FeedbackState> {
  // honeypot: bots fill every field
  if (str(fd, "website_hp", 200)) return { ok: true };

  const message = str(fd, "message", 4000);
  const email = str(fd, "email", 320);
  const fieldErrors: Record<string, string> = {};
  if (message.length < 3) fieldErrors.message = "Write a few words, please.";
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fieldErrors.email = "That email doesn't look right. Leave it blank if you'd rather.";
  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors };

  const { error } = await supabase()
    .from("feedback")
    .insert({ message, email: email || null, page: safePage(str(fd, "page", 300)) });
  if (error) {
    console.error("feedback insert failed", error);
    return { ok: false, error: "Something went wrong sending that. Please try again." };
  }
  return { ok: true };
}
