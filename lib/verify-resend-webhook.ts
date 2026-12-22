import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyResendWebhook(body: string, headers: Headers, secret: string) {
  const id = headers.get("svix-id");
  const timestamp = headers.get("svix-timestamp");
  const signatures = headers.get("svix-signature");
  const seconds = Number(timestamp);
  if (!id || !timestamp || !signatures || !Number.isInteger(seconds) || Math.abs(Date.now() / 1000 - seconds) > 300 || !secret.startsWith("whsec_")) return false;
  const key = Buffer.from(secret.slice(6), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest();
  return signatures.split(" ").some((item) => {
    const [version, encoded] = item.split(",");
    if (version !== "v1" || !encoded) return false;
    const actual = Buffer.from(encoded, "base64");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  });
}
