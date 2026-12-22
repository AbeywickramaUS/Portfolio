"use client";

import { useCallback, useEffect, useRef, useState, type FocusEvent, type FormEvent } from "react";
import Image from "next/image";
import { portfolioProjects, type PortfolioProject } from "@/data/projects";
import { gmailComposeHref } from "@/data/contact";

const projects = portfolioProjects.map((project) => ({ name: project.title, summary: `${project.summary} ${project.contribution}` }));

const skillsAnswer = "My skills include web and mobile development, API integration, databases, testing, and debugging. I work with React, React Native, Node.js, Flutter, Python, Java, MongoDB, and MySQL, among other tools. Explore the full skills section for the complete list.";

const verifiedScreenshots: Record<string, string> = {
  moodmate: "/assets/projects/moodmate/01-home.png",
  aquavet: "/assets/projects/aquavet/01-diagnosis.png",
  "tourism-management": "/assets/projects/tourism/01-landing.png",
};

type Message = { from: "visitor" | "portfolio"; text: string };
type ThreadMessage = { id: string; sender: "visitor" | "umesha"; body: string; created_at: string };

export default function PortfolioChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [threadMessages, setThreadMessages] = useState<ThreadMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState("");
  const [deliveryReady, setDeliveryReady] = useState(false);
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(portfolioProjects[0] ?? null);
  const [sceneOpen, setSceneOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [guideVisible, setGuideVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [pointerPaused, setPointerPaused] = useState(false);
  const [manualSelection, setManualSelection] = useState(false);
  const sceneTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const messagesRef = useRef<HTMLDivElement>(null);
  const lastThreadMessageId = useRef<string | null>(null);
  const guideRef = useRef<HTMLElement>(null);

  useEffect(() => {
    fetch("/api/contact", { cache: "no-store" }).then((response) => response.json()).then((data) => {
      setDeliveryReady(data.ready === true);
      if (Array.isArray(data.messages)) setThreadMessages(data.messages);
    }).catch(() => setDeliveryReady(false));
  }, []);

  useEffect(() => {
    if (!deliveryReady || !guideVisible || !pageVisible) return;
    const poll = () => fetch("/api/contact", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data && Array.isArray(data.messages)) setThreadMessages(data.messages); })
      .catch(() => {});
    const timer = setInterval(poll, 8000);
    return () => clearInterval(timer);
  }, [deliveryReady, guideVisible, pageVisible]);

  useEffect(() => {
    const latest = threadMessages.at(-1);
    if (!latest || latest.id === lastThreadMessageId.current) return;
    lastThreadMessageId.current = latest.id;
    if (latest.sender === "umesha") messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" });
  }, [threadMessages]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => { media.removeEventListener("change", update); sceneTimers.current.forEach(clearTimeout); };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setGuideVisible(entry.isIntersecting);
      if (entry.isIntersecting) setSceneOpen(true);
    }, { threshold: 0.35 });
    if (guideRef.current) observer.observe(guideRef.current);
    const updateVisibility = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", updateVisibility);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", updateVisibility); };
  }, []);

  const selectProject = useCallback((project: PortfolioProject) => {
    sceneTimers.current.forEach(clearTimeout);
    sceneTimers.current = [];
    messagesRef.current?.scrollTo({ top: 0, behavior: "instant" });
    if (activeProject?.slug === project.slug) {
      setSceneOpen(true);
      return;
    }
    if (reducedMotion) {
      setActiveProject(project);
      setSceneOpen(true);
      return;
    }
    setSceneOpen(false);
    const switchDelay = activeProject ? 290 : 0;
    sceneTimers.current.push(setTimeout(() => {
      setActiveProject(project);
      sceneTimers.current.push(setTimeout(() => setSceneOpen(true), 45));
    }, switchDelay));
  }, [activeProject, reducedMotion]);

  useEffect(() => {
    if (!guideVisible || !pageVisible || pointerPaused || manualSelection || reducedMotion || !activeProject) return;
    const timer = setTimeout(() => {
      const currentIndex = portfolioProjects.findIndex((project) => project.slug === activeProject.slug);
      selectProject(portfolioProjects[(currentIndex + 1) % portfolioProjects.length]);
    }, 8500);
    return () => clearTimeout(timer);
  }, [activeProject, guideVisible, pageVisible, pointerPaused, manualSelection, reducedMotion, selectProject]);

  function focusProject(project: PortfolioProject) {
    setPointerPaused(true);
    selectProject(project);
  }

  function leaveProjectChips(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPointerPaused(false);
  }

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
      setSendStatus("Live chat is not connected yet. Use Open Gmail to send this message directly.");
      return;
    }
    setSending(true);
    setSendStatus("");
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The message could not be sent.");
      if (Array.isArray(result.messages)) setThreadMessages(result.messages);
      setManualSelection(true);
      setSendStatus("Message sent to Umesha. Her Gmail reply will appear here.");
      setDraft("");
      requestAnimationFrame(() => messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" }));
    } catch (error) {
      setSendStatus(error instanceof Error ? error.message : "The message could not be sent.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section ref={guideRef} id="explore-my-work" className="portfolio-chat-section relative z-10 scroll-mt-24" aria-labelledby="portfolio-chat-title">
      <div className="portfolio-chat-shell mx-auto max-w-6xl">
        <div className="portfolio-chat-intro">
          <span className="portfolio-chat-kicker">EXPLORE MY WORK <span aria-hidden="true" /></span>
          <h2 id="portfolio-chat-title">Curious about a <em>project?</em></h2>
          <p>Choose a project and explore its purpose, features, and my role in building it.</p>
          <div className="portfolio-chat-options" aria-label="Explore topics">
            <button type="button" onClick={() => respond("My Projects")}>My Projects <span aria-hidden="true">↗</span></button>
            <button type="button" onClick={() => respond("My Skills")}>My Skills <span aria-hidden="true">↗</span></button>
          </div>
          <div className="portfolio-chat-projects" aria-label="Choose a project" onMouseLeave={() => setPointerPaused(false)} onBlur={leaveProjectChips}>
            {portfolioProjects.map((project) => <button type="button" key={project.slug} aria-pressed={activeProject?.slug === project.slug} onMouseEnter={() => focusProject(project)} onFocus={() => focusProject(project)} onClick={() => { setManualSelection(true); selectProject(project); }}>{project.title}</button>)}
          </div>
        </div>

        <div className="portfolio-chat-window" aria-label="Portfolio question and answer panel">
          <div className="portfolio-chat-window-top"><span className="portfolio-chat-status" /> PORTFOLIO GUIDE <span className="portfolio-chat-window-mark" aria-hidden="true">✦</span></div>
          <div ref={messagesRef} className="portfolio-chat-messages" role="log" aria-live={manualSelection || pointerPaused ? "polite" : "off"} aria-relevant="additions text">
            {activeProject && <div className="portfolio-guide-selection">
              <p className="portfolio-chat-bubble portfolio-chat-bubble-visitor">Show me {activeProject.title} and what it&apos;s about.</p>
              <div className={`portfolio-guide-scene ${sceneOpen ? "is-open" : "is-folded"}`} aria-label={`${activeProject.title} project display`}>
                <div className="portfolio-guide-sculpture" aria-hidden="true">U</div>
                <div className="portfolio-guide-stage">
                  <div className="portfolio-guide-canopy" aria-hidden="true" />
                  <div className="portfolio-guide-clasp" aria-hidden="true">U</div>
                  <div className="portfolio-guide-wing portfolio-guide-wing-left"><span>Purpose</span><p>{activeProject.purpose}</p></div>
                  <div className="portfolio-guide-center">
                    <div className="portfolio-guide-screen">
                    {activeProject.slug === "meal-dish-mad" ? <div className="portfolio-guide-no-shot"><Image src="/assets/projects/employee-records-logo.svg" alt="Employee Records project logo" width={116} height={116} /><span>Employee-records app screenshot unavailable</span></div> : <Image src={verifiedScreenshots[activeProject.slug] ?? activeProject.image ?? ""} alt={activeProject.imageAlt ?? `${activeProject.title} project image`} fill sizes="(max-width: 767px) 80vw, 360px" className="portfolio-guide-shot" />}
                    </div>
                    <span className="portfolio-guide-screen-label">{activeProject.title}</span>
                  </div>
                  <div className="portfolio-guide-wing portfolio-guide-wing-right"><span>My role</span><p>{activeProject.contribution}</p></div>
                </div>
              </div>
              <div className="portfolio-guide-answer"><strong>{activeProject.title}</strong><p>{activeProject.summary}</p></div>
            </div>}
            {messages.length === 0 && !activeProject ? (
              <div className="portfolio-chat-welcome"><span aria-hidden="true">✦</span><strong>What would you like to explore?</strong><p>Select a project or ask about my skills to get started.</p></div>
            ) : messages.map((message, index) => <p key={index} className={`portfolio-chat-bubble portfolio-chat-bubble-${message.from}`}>{message.text}</p>)}
            {threadMessages.length > 0 && <div className="portfolio-chat-thread" role="log" aria-label="Conversation with Umesha" aria-live="polite">
              {threadMessages.map((message) => <div key={message.id} className={`portfolio-chat-thread-message portfolio-chat-thread-${message.sender}`}><strong>{message.sender === "umesha" ? "Umesha" : "You"}</strong><p>{message.body}</p></div>)}
            </div>}
          </div>
          <form className="portfolio-chat-form" onSubmit={submit}>
            <label className="sr-only" htmlFor="portfolio-chat-question">Message Umesha</label>
            <textarea id="portfolio-chat-question" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message to Umesha..." maxLength={500} rows={2} required />
            <button type="submit" aria-label="Send message to Umesha" disabled={!draft.trim() || sending || !deliveryReady}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" /></svg></button>
          </form>
          <div className="portfolio-chat-contact-actions">
            <p className="portfolio-chat-send-note" role="status">
              {sendStatus || (deliveryReady ? "Send Umesha a message. Her Gmail reply will appear in this chat." : "Live chat is not connected yet. Use Open Gmail to contact Umesha.")}
            </p>
            <a href={gmailComposeHref(draft)} target="_blank" rel="noopener noreferrer" className="portfolio-chat-email-action" aria-label="Open Gmail to email Umesha at umeshashehani23@gmail.com">Open Gmail <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
