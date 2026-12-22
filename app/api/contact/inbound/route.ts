import { NextRequest, NextResponse } from "next/server";
import { contactEmail } from "@/data/contact";
import { chatConfigured, conversationExists, createOwnerMessage } from "@/lib/chat-store";
import { verifyResendWebhook } from "@/lib/verify-resend-webhook";

export const runtime = "nodejs";

type ReceivedEvent = { type?: string; data?: { email_id?: string; from?: string; to?: string[] } };
type ReceivedEmail = { from?: string; to?: string[]; text?: string | null };

function address(value: string) {
  return (value.match(/<([^>]+)>/)?.[1] ?? value).trim().toLowerCase();
}

function replyText(text: string) {
  return text.replace(/\r\n/g, "\n")
    .split(/\nOn .{1,240}wrote:\s*\n/i)[0]
    .split(/\n\s*>/)[0]
    .split(/\n--\s*\n/)[0]
    .trim().slice(0, 4000);
}

export async function POST(request: NextRequest) {
  if (!chatConfigured()) return NextResponse.json({ error: "Chat is not configured." }, { status: 503 });
  const raw = await request.text();
  if (!verifyResendWebhook(raw, request.headers, process.env.RESEND_WEBHOOK_SECRET!)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: ReceivedEvent;
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid payload." }, { status: 400 }); }
  if (event.type !== "email.received" || !event.data?.email_id) return NextResponse.json({ ok: true });
  if (address(event.data.from ?? "") !== contactEmail) return NextResponse.json({ ok: true });

  const domain = process.env.CONTACT_REPLY_DOMAIN!.toLowerCase().replace(/^@/, "");
  const recipients = event.data.to ?? [];
  const match = recipients.map(address).map((to) => to.match(/^reply\+([0-9a-f-]{36})@([a-z0-9.-]+)$/)).find((parts) => parts?.[2] === domain);
  const conversationId = match?.[1];
  if (!conversationId) return NextResponse.json({ ok: true });

  try {
    if (!(await conversationExists(conversationId))) return NextResponse.json({ ok: true });
    const inbound = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(event.data.email_id)}`, {
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "User-Agent": "UmeshaPortfolio/1.0" },
      cache: "no-store",
    });
    if (!inbound.ok) throw new Error("Could not retrieve inbound email.");
    const email = await inbound.json() as ReceivedEmail;
    if (address(email.from ?? "") !== contactEmail || !(email.to ?? []).map(address).includes(`reply+${conversationId}@${domain}`)) return NextResponse.json({ ok: true });
    const body = replyText(email.text ?? "");
    if (!body) return NextResponse.json({ ok: true });
    await createOwnerMessage(conversationId, event.data.email_id, body);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Reply sync failed; retry webhook delivery." }, { status: 503 });
  }
}
