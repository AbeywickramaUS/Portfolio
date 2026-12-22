import "server-only";

export type ChatEntry = {
  id: string;
  conversation_id: string;
  sender: "visitor" | "umesha";
  body: string;
  created_at: string;
  delivery_state: "pending" | "sent" | "failed";
  email_id: string | null;
};

export function chatConfigured() {
  return Boolean(
    process.env.RESEND_API_KEY && process.env.CONTACT_EMAIL_FROM &&
    process.env.CONTACT_REPLY_DOMAIN && process.env.RESEND_WEBHOOK_SECRET &&
    process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY,
  );
}

function endpoint(query = "") {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  if (!url || !/^https:\/\/[a-z0-9.-]+\.supabase\.co$/i.test(url)) throw new Error("Chat database URL is not configured.");
  return `${url}/rest/v1/portfolio_chat_messages${query}`;
}

async function databaseRequest(query: string, init: RequestInit = {}) {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("Chat database key is not configured.");
  const response = await fetch(endpoint(query), {
    ...init,
    headers: { apikey: key, "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Chat database request failed (${response.status}).`);
  return response;
}

export async function getConversation(id: string): Promise<ChatEntry[]> {
  const query = `?conversation_id=eq.${encodeURIComponent(id)}&delivery_state=eq.sent&select=id,conversation_id,sender,body,created_at,delivery_state,email_id&order=created_at.asc&limit=100`;
  const response = await databaseRequest(query);
  return response.json();
}

export async function conversationExists(id: string) {
  const response = await databaseRequest(`?conversation_id=eq.${encodeURIComponent(id)}&select=id&limit=1`);
  const entries = await response.json();
  return Array.isArray(entries) && entries.length > 0;
}

export async function createVisitorMessage(id: string, messageId: string, body: string) {
  const response = await databaseRequest("?select=id,conversation_id,sender,body,created_at,delivery_state,email_id", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ id: messageId, conversation_id: id, sender: "visitor", body, delivery_state: "pending" }),
  });
  const entries = await response.json() as ChatEntry[];
  return entries[0];
}

export async function setMessageDelivery(messageId: string, state: "sent" | "failed") {
  await databaseRequest(`?id=eq.${encodeURIComponent(messageId)}`, {
    method: "PATCH",
    body: JSON.stringify({ delivery_state: state }),
  });
}

export async function createOwnerMessage(id: string, emailId: string, body: string) {
  const existing = await databaseRequest(`?email_id=eq.${encodeURIComponent(emailId)}&select=id&limit=1`);
  if ((await existing.json() as unknown[]).length) return;
  try {
    await databaseRequest("", {
      method: "POST",
      body: JSON.stringify({ conversation_id: id, sender: "umesha", body, delivery_state: "sent", email_id: emailId }),
    });
  } catch (error) {
    // A webhook retry may race the original delivery. The unique email_id still prevents duplicates.
    if (error instanceof Error && error.message.includes("(409)")) return;
    throw error;
  }
}
