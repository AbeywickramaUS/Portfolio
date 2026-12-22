"use client";

import { useSyncExternalStore } from "react";

const format = () =>
  new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Colombo" }).format(new Date());

function everySecond(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

/** A postmark carrying the time in Matara right now. */
export default function MataraTime() {
  const time = useSyncExternalStore(everySecond, format, () => "");
  return (
    <div className="postmark">
      <svg viewBox="0 0 260 130" aria-hidden="true">
        <defs><path id="postmark-ring" d="M22 65 a43 43 0 0 1 86 0" /></defs>
        <g fill="none" stroke="currentColor" strokeWidth="3">
          <circle cx="65" cy="65" r="60" /><circle cx="65" cy="65" r="36" />
          <path d="M128 38 q16 -10 32 0 t32 0 t32 0 t32 0 M128 56 q16 -10 32 0 t32 0 t32 0 t32 0 M128 74 q16 -10 32 0 t32 0 t32 0 t32 0 M128 92 q16 -10 32 0 t32 0 t32 0 t32 0" />
        </g>
        <text fill="currentColor" fontSize="17" fontWeight="700"><textPath href="#postmark-ring" startOffset="50%" textAnchor="middle">Matara</textPath></text>
        <text x="65" y="71" fill="currentColor" fontSize="16" fontWeight="700" textAnchor="middle">{time}</text>
      </svg>
      <p className="visually-hidden">{time ? `It's ${time} in Matara, Sri Lanka.` : "Matara, Sri Lanka."}</p>
    </div>
  );
}
