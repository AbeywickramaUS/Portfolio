"use client";

import { useEffect, useState, type FormEvent } from "react";
import { gmailComposeHref } from "@/data/contact";

type ThreadMessage = { id: string; sender: "visitor" | "umesha"; body: string };

/*
 * With the chat service configured (CONTACT_SETUP.md), messages are sent from here and Umesha's
 * email replies appear in the thread. Without it, the same form opens a Gmail draft instead.
 */
export default function MessageForm() {
  const [draft, setDraft] = useState("");
  const [live, setLive] = useState(false);
  const [thread, setThread] = useState<ThreadMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function check() {
      let ready = false;
      if (document.visibilityState === "visible") {
        try {
          const data = await (await fetch("/api/contact", { cache: "no-store" })).json();
          if (stopped) return;
          ready = data.ready === true;
          setLive(ready);
          if (ready && Array.isArray(data.messages)) setThread(data.messages);
        } catch {
          ready = true; // A dropped connection: try again on the next round.
        }
      } else ready = true;
      if (ready && !stopped) timer = setTimeout(check, 8000);
    }
    check();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const message = draft.trim();
    if (message.length < 5) {
      setStatus("Write at least a few words first.");
      return;
    }
    if (!live) {
      window.open(gmailComposeHref(message), "_blank", "noopener,noreferrer");
      setStatus("Your message is in a Gmail draft in the new tab. Press send there.");
      return;
    }
    setSending(true);
    setStatus("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (Array.isArray(result.messages)) setThread(result.messages);
      setDraft("");
      setStatus("Message sent. My reply will appear here.");
    } catch (error) {
      setStatus((error instanceof Error && error.message) || "The message didn't go through. Try again, or email me instead.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="note" onSubmit={submit}>
      {thread.length > 0 && (
        <ol className="thread" data-lenis-prevent aria-label="Your conversation with Umesha" aria-live="polite">
          {thread.map((message) => (
            <li key={message.id} className={`from-${message.sender}`}>
              <strong>{message.sender === "umesha" ? "Umesha" : "You"}</strong> {message.body}
            </li>
          ))}
        </ol>
      )}
      <label htmlFor="message">Your message</label>
      <textarea id="message" data-lenis-prevent rows={5} placeholder="Hi Umesha," maxLength={500} value={draft} onChange={(event) => setDraft(event.target.value)} aria-describedby="message-status" />
      <div className="note-foot">
        <button type="submit" className="button" disabled={sending}>{sending ? "Sending" : live ? "Send message" : "Write in Gmail"}</button>
        <p id="message-status" role="status">{status || (live ? "I reply by email and it shows up here." : "Opens a draft addressed to me.")}</p>
      </div>
    </form>
  );
}
