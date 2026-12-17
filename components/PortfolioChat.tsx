"use client";

import { useState, type FormEvent } from "react";

const projects = [
  { name: "Moodmate", summary: "Moodmate is a context-aware Flutter mobile app with explainable AI suggestions, a customized preference interface, and allergy input. I built it with Flutter, Dart, and REST APIs." },
  { name: "AquaVet", summary: "AquaVet is a cross-platform fish disease diagnosis and aquarium management app. I built the mobile experience with React Native and connected it to a Python backend through REST APIs." },
  { name: "Tourism Management", summary: "Tourism Management is a full-stack platform for tourism workflows. I worked with MongoDB, Express, React, Node.js, and JWT authentication, including backend optimization." },
  { name: "E-Commerce Platforms", summary: "Meal Dish Shop and Bookwarm are e-commerce builds using MERN and Java. My work included backend optimization and secure authentication." },
];

const skillsAnswer = "My skills include web and mobile development, API integration, databases, testing, and debugging. I work with React, React Native, Node.js, Flutter, Python, Java, MongoDB, and MySQL, among other tools. Explore the full skills section for the complete list.";

type Message = { from: "visitor" | "portfolio"; text: string };

export default function PortfolioChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");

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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question) return;
    respond(question);
    setDraft("");
  }

  return (
    <section className="portfolio-chat-section relative z-10" aria-labelledby="portfolio-chat-title">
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
            <label className="sr-only" htmlFor="portfolio-chat-question">Ask about a project or skill</label>
            <input id="portfolio-chat-question" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about a project or skill..." maxLength={180} />
            <button type="submit" aria-label="Send question" disabled={!draft.trim()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" /></svg></button>
          </form>
        </div>
      </div>
    </section>
  );
}
