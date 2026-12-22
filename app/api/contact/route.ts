import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { contactEmail } from "@/data/contact";
import { chatConfigured, createVisitorMessage, getConversation, setMessageDelivery } from "@/lib/chat-store";

export const runtime = "nodejs";

const attempts = new Map<string, { count: number; expires: number }>();

const conversationCookie = "portfolio_chat";
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function smsConfigured() {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_SMS_FROM);
}

function whatsappConfigured() {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_FROM && process.env.TWILIO_WHATSAPP_CONTENT_SID && process.env.TWILIO_MESSAGING_SERVICE_SID);
}

export async function GET(request: NextRequest) {
  if (!chatConfigured()) return NextResponse.json({ ready: false, messages: [] }, { headers: { "Cache-Control": "private, no-store" } });
  const conversationId = request.cookies.get(conversationCookie)?.value;
  try {
    const messages = conversationId && uuidPattern.test(conversationId) ? await getConversation(conversationId) : [];
    return NextResponse.json({ ready: true, messages }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ ready: false, messages: [], error: "Chat history is temporarily unavailable." }, { status: 503 });
  }
}

async function sendEmail(message: string, conversationId: string, messageId: string) {
  const replyDomain = process.env.CONTACT_REPLY_DOMAIN?.trim().toLowerCase();
  if (!replyDomain || !/^[a-z0-9.-]+$/.test(replyDomain)) throw new Error("Invalid reply domain.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": messageId },
    body: JSON.stringify({
      from: process.env.CONTACT_EMAIL_FROM,
      to: [contactEmail],
      reply_to: `reply+${conversationId}@${replyDomain}`,
      subject: `Portfolio chat ${conversationId.slice(0, 8)}`,
      text: `New visitor message:\n\n${message}\n\nReply to this email in Gmail. Your reply will appear in the visitor's portfolio chat.`,
    }),
  });
  return response.ok;
}

async function sendTwilio(channel: "sms" | "whatsapp", message: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID!;
  const token = process.env.TWILIO_AUTH_TOKEN!;
  const destination = channel === "whatsapp" ? "+94705276499" : "+94769961604";
  const body = new URLSearchParams();
  body.set("To", channel === "whatsapp" ? `whatsapp:${destination}` : destination);
  if (channel === "whatsapp") {
    body.set("From", `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`);
    body.set("MessagingServiceSid", process.env.TWILIO_MESSAGING_SERVICE_SID!);
    body.set("ContentSid", process.env.TWILIO_WHATSAPP_CONTENT_SID!);
    body.set("ContentVariables", JSON.stringify({ "1": message.replace(/\s+/g, " ") }));
  } else {
    body.set("From", process.env.TWILIO_SMS_FROM!);
    body.set("Body", `Portfolio question: ${message}`);
  }
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  return response.ok;
}

export async function POST(request: NextRequest) {
  if (!chatConfigured()) return NextResponse.json({ error: "Two-way chat is not configured yet. Use the Gmail button to contact Umesha." }, { status: 503 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const previous = attempts.get(ip);
  const entry = previous && previous.expires > now ? previous : { count: 0, expires: now + 60 * 60 * 1000 };
  if (entry.count >= 5) return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });

  let data: unknown;
  try { data = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!data || typeof data !== "object") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const payload = data as Record<string, unknown>;
  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  if (message.length < 5 || message.length > 500) {
    return NextResponse.json({ error: "Enter a message of 5–500 characters." }, { status: 400 });
  }
  entry.count++;
  attempts.set(ip, entry);

  const cookieId = request.cookies.get(conversationCookie)?.value;
  const conversationId = cookieId && uuidPattern.test(cookieId) ? cookieId : randomUUID();
  const messageId = randomUUID();
  let savedMessage;
  try {
    savedMessage = await createVisitorMessage(conversationId, messageId, message);
  } catch {
    return NextResponse.json({ error: "The chat could not save your message. Please try again." }, { status: 503 });
  }

  let emailDelivered = false;
  try { emailDelivered = await sendEmail(message, conversationId, messageId); } catch { /* Report delivery failure below. */ }
  if (!emailDelivered) {
    await setMessageDelivery(messageId, "failed").catch(() => {});
    return NextResponse.json({ error: "Gmail notification could not be sent. Please use the Open Gmail button instead." }, { status: 502 });
  }
  try { await setMessageDelivery(messageId, "sent"); } catch {
    return NextResponse.json({ error: "Your email was sent, but chat history could not update. Please avoid resending this message." }, { status: 503 });
  }

  const notifications = await Promise.allSettled([
    smsConfigured() ? sendTwilio("sms", message) : Promise.resolve(false),
    whatsappConfigured() ? sendTwilio("whatsapp", message) : Promise.resolve(false),
  ]);
  const delivered = { email: true, sms: notifications[0].status === "fulfilled" && notifications[0].value, whatsapp: notifications[1].status === "fulfilled" && notifications[1].value };
  let messages: Awaited<ReturnType<typeof getConversation>> = [{ ...savedMessage, delivery_state: "sent" }];
  try { messages = await getConversation(conversationId); } catch { /* Return the newly sent message below. */ }
  const response = NextResponse.json({ ok: true, delivered, messages }, { headers: { "Cache-Control": "private, no-store" } });
  response.cookies.set(conversationCookie, conversationId, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 90 });
  return response;
}
