import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const attempts = new Map<string, { count: number; expires: number }>();

function requiredConfig() {
  const names = ["RESEND_API_KEY", "CONTACT_EMAIL_FROM", "TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_SMS_FROM", "TWILIO_WHATSAPP_FROM", "TWILIO_WHATSAPP_CONTENT_SID", "TWILIO_MESSAGING_SERVICE_SID"] as const;
  return names.every((name) => Boolean(process.env[name]));
}

export async function GET() {
  return NextResponse.json({ ready: requiredConfig() });
}

async function sendEmail(message: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_EMAIL_FROM,
      to: ["umeshashehani23@gmail.com"],
      subject: "New portfolio question",
      text: message,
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
  if (!requiredConfig()) return NextResponse.json({ error: "Contact delivery is not configured yet." }, { status: 503 });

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

  const results = await Promise.allSettled([
    sendEmail(message),
    sendTwilio("sms", message),
    sendTwilio("whatsapp", message),
  ]);
  const delivered = { email: results[0].status === "fulfilled" && results[0].value, sms: results[1].status === "fulfilled" && results[1].value, whatsapp: results[2].status === "fulfilled" && results[2].value };
  if (delivered.email && delivered.sms && delivered.whatsapp) return NextResponse.json({ ok: true, delivered });
  return NextResponse.json({ error: "Some notifications could not be sent. Please use the contact links above if you do not receive a reply.", delivered }, { status: 502 });
}
