"use client";

import { useEffect, useState, type FormEvent } from "react";
import { portfolioProjects } from "@/data/projects";

const projects = portfolioProjects.map((project) => ({ name: project.title, summary: `${project.summary} ${project.contribution}` }));

const skillsAnswer = "My skills include web and mobile development, API integration, databases, testing, and debugging. I work with React, React Native, Node.js, Flutter, Python, Java, MongoDB, and MySQL, among other tools. Explore the full skills section for the complete list.";

type Message = { from: "visitor" | "portfolio"; text: string };

export default function PortfolioChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState("");
  const [deliveryReady, setDeliveryReady] = useState(false);

  useEffect(() => {
    fetch("/api/contact").then((response) => response.json()).then((data) => setDeliveryReady(data.ready === true)).catch(() => setDeliveryReady(false));
  }, []);

  function respond(question: string) {
    const normalized = question.toLowerCase();
    const match = projects.find((project) => normalized.includes(project.name.toLowerCase()) || (project.name === "E-Commerce Platforms" && /e.?commerce|meal dish|bookwarm/.test(normalized)));
    const answer = match?.summary ?? (/skill|stack|technology|tools/.test(normalized)
      ? skillsAnswer
      : /project|work|built/.test(normalized)
        ? `I've featured ${projects.map((project) => project.name).join(", ")}. Choose a project below to read about it.`
        : "I can share details about my projects and skills. Choose a topic below, or ask about a project by name.");
    setMessages((current) => [...current, { from: "visitor", text: question }, { from: "portfolio", text: answer }]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || sending) return;
    if (!deliveryReady) {
      respond(message);
      setDraft("");
      setSendStatus("This answer is generated from the portfolio. Direct message delivery is not configured yet.");
      return;
    }
    setSending(true);
    setSendStatus("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The message could not be sent.");
      setMessages((current) => [...current, { from: "visitor", text: message }, { from: "portfolio", text: "Your message was delivered to Umesha." }]);
      setSendStatus("Message sent. Include your email or phone in future messages if you’d like a reply.");
      setDraft("");
    } catch (error) {
      setSendStatus(error instanceof Error ? error.message : "The message could not be sent.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="explore-my-work" className="portfolio-chat-section relative z-10 scroll-mt-24" aria-labelledby="portfolio-chat-title">
      <div className="portfolio-chat-shell mx-auto max-w-6xl">
        <div className="portfolio-chat-intro">
          <span className="portfolio-chat-kicker">EXPLORE MY WORK <span aria-hidden="true" /></span>
          <h2 id="portfolio-chat-title">Curious about a <em>project?</em></h2>
          <p>Choose a project and explore its purpose, features, and my role in building it.</p>
          <div className="portfolio-chat-options" aria-label="Explore topics">
            <button type="button" onClick={() => respond("My Projects")}>My Projects <span aria-hidden="true">↗</span></button>
            <button type="button" onClick={() => respond("My Skills")}>My Skills <span aria-hidden="true">↗</span></button>
          </div>
          <div className="portfolio-chat-projects" aria-label="Choose a project">
            {projects.map((project) => <button type="button" key={project.name} onClick={() => respond(project.name)}>{project.name}</button>)}
          </div>
        </div>

        <div className="portfolio-chat-window" aria-label="Portfolio question and answer panel">
          <div className="portfolio-chat-window-top"><span className="portfolio-chat-status" /> PORTFOLIO GUIDE <span className="portfolio-chat-window-mark" aria-hidden="true">✦</span></div>
          <div className="portfolio-chat-messages" role="log" aria-live="polite" aria-relevant="additions text">
            {messages.length === 0 ? (
              <div className="portfolio-chat-welcome"><span aria-hidden="true">✦</span><strong>What would you like to explore?</strong><p>Select a project or ask about my skills to get started.</p></div>
            ) : messages.map((message, index) => <p key={index} className={`portfolio-chat-bubble portfolio-chat-bubble-${message.from}`}>{message.text}</p>)}
          </div>
          <form className="portfolio-chat-form" onSubmit={submit}>
            <label className="sr-only" htmlFor="portfolio-chat-question">Message Umesha</label>
            <textarea id="portfolio-chat-question" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask a follow-up question..." maxLength={500} rows={2} required />
            <button type="submit" aria-label={deliveryReady ? "Send message to Umesha" : "Ask the portfolio guide"} disabled={!draft.trim() || sending}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" /></svg></button>
          </form>
          <p className="portfolio-chat-send-note" role="status">
            {sendStatus || (deliveryReady ? "Send Umesha a question. Include your email or phone if you’d like a reply." : "Ask about a project or skill for an instant answer. Direct message delivery is not configured yet.")}
            {!deliveryReady && <> <a href="mailto:umeshashehani23@gmail.com" className="text-neon-cyan underline underline-offset-2">Email Umesha directly</a>.</>}
          </p>
        </div>
      </div>
    </section>
  );
}
