"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { getContact } from "./content";

type Field = "name" | "email" | "message";

export type ContactState = {
  status: "idle" | "invalid" | "failed" | "sent";
  errors?: Partial<Record<Field, string>>;
  /** What was typed, so nothing is lost when the form comes back with an error. */
  values?: Record<Field, string>;
};

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

// Kept in memory, so it is per server instance. Enough to slow down a simple bot.
const recentByIp = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  for (const [key, times] of recentByIp) {
    if (times.every((time) => now - time > WINDOW_MS)) recentByIp.delete(key);
  }
  const recent = (recentByIp.get(ip) ?? []).filter((time) => now - time <= WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  recentByIp.set(ip, [...recent, now]);
  return false;
}

function validate({ name, email, message }: Record<Field, string>) {
  const errors: ContactState["errors"] = {};
  if (!name) errors.name = "Please enter your name.";
  else if (name.length > 100) errors.name = "Please keep your name under 100 characters.";
  if (email.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (message.length < 10) errors.message = "Please write at least 10 characters.";
  else if (message.length > 5000) errors.message = "Please keep your message under 5,000 characters.";
  return errors;
}

/** Resolves only once Resend has accepted the message for delivery. */
async function deliver({ name, email, message }: Record<Field, string>) {
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL) {
    throw new Error("RESEND_API_KEY and CONTACT_FROM_EMAIL are not set. See .env.example.");
  }
  const { email: to } = await getContact();
  const body = JSON.stringify({
    from: CONTACT_FROM_EMAIL,
    to: [to],
    reply_to: email,
    subject: `Portfolio message from ${name.replace(/\s+/g, " ")}`,
    text: `${message}\n\nFrom: ${name}\nEmail: ${email}`,
  });
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
      // The same message sent twice within a day is only delivered once.
      "Idempotency-Key": createHash("sha256").update(body).digest("hex"),
    },
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend answered with status ${response.status}.`);
  const { id } = (await response.json()) as { id?: string };
  if (!id) throw new Error("Resend did not confirm the message.");
}

export async function sendMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const read = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const values = { name: read("name"), email: read("email"), message: read("message") };

  // Hidden from people, so only bots fill it in.
  if (read("website")) return { status: "failed", values };

  const errors = validate(values);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors, values };

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (isRateLimited(ip)) return { status: "failed", values };

  try {
    await deliver(values);
    return { status: "sent" };
  } catch (error) {
    // Never log what the visitor wrote.
    console.error("Contact form:", error instanceof Error ? error.message : "unknown error");
    return { status: "failed", values };
  }
}
