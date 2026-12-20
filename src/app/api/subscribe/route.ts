import { NextResponse } from "next/server";

const MAILERLITE_SUBSCRIBERS = "https://connect.mailerlite.com/api/subscribers";
// Simple shape check; MailerLite does the real validation and answers 422.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type SubscribeResult = { status: "subscribed" | "already" } | { error: string };

function fail(error: string, status: number) {
  return NextResponse.json<SubscribeResult>({ error }, { status });
}

/**
 * Adds a visitor to the newsletter group. MailerLite upserts: 201 is a new subscriber,
 * 200 an existing one. Joining the group starts the welcome automation once per person.
 * shortcut: no rate limit beyond the honeypot; add a Vercel firewall rule if spam shows up.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Send a JSON body.", 400);
  }

  const { email: rawEmail, company } = (body ?? {}) as { email?: unknown; company?: unknown };
  // Honeypot: people never see this field, so anything in it came from a bot. Answer as if it worked.
  if (typeof company === "string" && company.length > 0) {
    return NextResponse.json<SubscribeResult>({ status: "subscribed" });
  }

  const email = typeof rawEmail === "string" ? rawEmail.trim() : "";
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    return fail("Check the email address and try again.", 400);
  }

  const apiKey = process.env.MAILERLITE_API_KEY;
  const groupId = process.env.MAILERLITE_GROUP_ID;
  if (!apiKey || !groupId) {
    console.error("subscribe: MAILERLITE_API_KEY or MAILERLITE_GROUP_ID is not set");
    return fail("Subscriptions are unavailable right now. Please try again later.", 503);
  }

  let response: Response;
  try {
    response = await fetch(MAILERLITE_SUBSCRIBERS, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      // Submitting the form again is a fresh opt-in, so someone who once unsubscribed is reactivated.
      body: JSON.stringify({ email, groups: [groupId], resubscribe: true }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error("subscribe: MailerLite request failed", error);
    return fail("We couldn't reach the mailing service. Please try again.", 502);
  }

  if (response.status === 201) return NextResponse.json<SubscribeResult>({ status: "subscribed" });
  if (response.status === 200) return NextResponse.json<SubscribeResult>({ status: "already" });
  if (response.status === 422) return fail("Check the email address and try again.", 400);

  console.error("subscribe: MailerLite answered", response.status, await response.text().catch(() => ""));
  return fail("Something went wrong on our side. Please try again.", 502);
}
