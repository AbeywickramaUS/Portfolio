import Link from "next/link";
import type { ReactNode } from "react";
import type { PortfolioProject } from "@/data/projects";

/* Projects without a screenshot get a drawn scene of their subject. These are illustrations, never mock screens. */

function Fish({ className, color, fin }: { className: string; color: string; fin: string }) {
  return (
    <g className={className}>
      <g className="fish-body">
        <path className="fish-tail" d="M-44 0 L-84 -28 Q-72 0 -84 28Z" fill={fin} />
        <path d="M-6 -30 Q18 -58 34 -24Z M-4 28 Q8 50 22 24Z" fill={fin} />
        <path d="M-52 0 C-30 -44 40 -44 64 0 C40 44 -30 44 -52 0Z" fill={color} />
        <path d="M20 -31 Q6 0 20 31" fill="none" stroke={fin} strokeWidth="9" />
        <circle cx="42" cy="-8" r="6" fill="#181b33" />
      </g>
    </g>
  );
}

const scenes: Record<string, ReactNode> = {
  aquavet: (
    <>
      <rect width="600" height="800" fill="#2b7f93" />
      <path d="M90 0 L10 800 H190 L230 0Z M360 0 L330 800 H480 L460 0Z" fill="#5fb0ba" opacity=".32" />
      <path d="M0 690 Q150 640 300 690 T600 680 V800 H0Z" fill="#efc9a4" />
      <g className="weeds" fill="none" strokeLinecap="round" strokeWidth="20">
        <path d="M90 720 Q50 620 100 540 T90 380" stroke="#1d5b58" />
        <path d="M135 730 Q170 650 130 580 T150 480" stroke="#2f8a6d" />
        <path d="M510 720 Q560 610 505 520 T530 330" stroke="#1d5b58" />
        <path d="M465 730 Q430 660 470 600" stroke="#2f8a6d" />
      </g>
      <Fish className="fish fish-one" color="#ff6a45" fin="#ffc0ad" />
      <Fish className="fish fish-two" color="#ffc857" fin="#e8903d" />
      <Fish className="fish fish-three" color="#f1d3cc" fin="#d9747a" />
      <g className="bubbles" fill="none" stroke="#dff4f3" strokeWidth="4">
        <circle cx="290" cy="640" r="12" /><circle cx="325" cy="590" r="8" /><circle cx="300" cy="530" r="16" /><circle cx="335" cy="460" r="7" />
      </g>
    </>
  ),
  "tourism-management": (
    <>
      <rect width="600" height="800" fill="#f3b79f" />
      <circle cx="420" cy="210" r="86" fill="#ffe3b5" />
      <path d="M0 420 L130 250 L250 380 L390 200 L600 430 V800 H0Z" fill="#7f7fb5" />
      <path className="hill" d="M-60 520 Q90 390 260 490 T660 440 V800 H-60Z" fill="#3f7d64" />
      <g className="tea" fill="none" stroke="#5c9a74" strokeWidth="8"><path d="M-20 590 Q160 480 330 570 T640 530" /><path d="M-20 640 Q160 530 330 620 T640 580" /></g>
      <path d="M0 680 H600 V800 H0Z" fill="#2a5a4a" />
      <g fill="#6d5a68"><path d="M0 668 H600 V684 H0Z" /><path d="M60 684 h34 v116 h-34Z M250 684 h34 v116 h-34Z M440 684 h34 v116 h-34Z" /></g>
      <g className="train">
        {[0, 1, 2].map((car) => (
          <g key={car} transform={`translate(${car * 262} 0)`}>
            <rect x="0" y="540" width="252" height="112" rx="12" fill="#2f55a4" />
            <rect x="0" y="612" width="252" height="12" fill="#ffc857" />
            {[18, 76, 134, 192].map((x) => <rect key={x} x={x} y="562" width="42" height="36" rx="5" fill="#ffe9c9" />)}
            <circle cx="52" cy="656" r="13" fill="#181b33" /><circle cx="200" cy="656" r="13" fill="#181b33" />
          </g>
        ))}
      </g>
    </>
  ),
  "e-commerce-platforms": (
    <>
      <rect width="600" height="800" fill="#c65b4c" />
      <path d="M0 0 H600 V120 Q550 170 500 120 Q450 170 400 120 Q350 170 300 120 Q250 170 200 120 Q150 170 100 120 Q50 170 0 120Z" fill="#ffe3b5" />
      <path d="M100 0 H200 V120 Q150 170 100 120Z M300 0 H400 V120 Q350 170 300 120Z M500 0 H600 V120 Q550 170 500 120Z" fill="#ff8a6b" />
      <rect y="440" width="600" height="22" fill="#7c2c2f" /><rect y="716" width="600" height="84" fill="#7c2c2f" />
      <g className="books">
        <rect x="70" y="250" width="54" height="190" fill="#1c2145" /><rect x="128" y="220" width="44" height="220" fill="#ffc857" /><rect x="176" y="270" width="62" height="170" fill="#8fa6d6" />
        <rect className="book-lean" x="246" y="232" width="46" height="208" fill="#f1d3cc" />
        <g fill="#fff" opacity=".7"><rect x="82" y="276" width="30" height="8" /><rect x="138" y="246" width="24" height="8" /><rect x="190" y="296" width="34" height="8" /></g>
        <rect x="370" y="404" width="170" height="36" fill="#3f7d64" /><rect x="385" y="370" width="146" height="34" fill="#f1d3cc" /><rect x="376" y="336" width="150" height="34" fill="#1c2145" />
      </g>
      <g className="steam" fill="none" stroke="#ffe3b5" strokeWidth="10" strokeLinecap="round"><path d="M250 560 q-18 -24 0 -46 t0 -40" /><path d="M300 552 q-18 -24 0 -46 t0 -40" /><path d="M350 560 q-18 -24 0 -46 t0 -40" /></g>
      <path d="M170 620 Q300 520 430 620Z" fill="#fff6e6" /><circle cx="240" cy="606" r="16" fill="#ff6a45" /><circle cx="350" cy="604" r="18" fill="#3f7d64" /><circle cx="298" cy="584" r="14" fill="#ffc857" />
      <path d="M130 620 H470 Q450 716 350 716 H250 Q150 716 130 620Z" fill="#1c2145" />
    </>
  ),
  "meal-dish-mad": (
    <>
      <rect width="600" height="800" fill="#ffc857" />
      <circle cx="300" cy="500" r="330" fill="#f5b13b" />
      <g className="badge">
        <path d="M270 -20 L292 300 M330 -20 L308 300" stroke="#c23b2a" strokeWidth="26" />
        <rect x="272" y="286" width="56" height="50" rx="10" fill="#8d93b5" />
        <rect x="140" y="326" width="320" height="400" rx="24" fill="#fff" />
        <path d="M140 420 V350 Q140 326 164 326 H436 Q460 326 460 350 V420Z" fill="#1c2145" /><rect x="262" y="348" width="76" height="14" rx="7" fill="#ffc857" />
        <circle cx="300" cy="490" r="92" fill="#f1d3cc" />
        <path d="M222 540 Q300 480 378 540 Q350 582 300 582 T222 540Z" fill="#ff6a45" /><circle cx="300" cy="468" r="40" fill="#8a5a44" /><path d="M258 470 Q256 418 300 418 T342 470 Q330 440 300 442 T258 470Z" fill="#181b33" />
        <g fill="#c9cfe4"><rect x="190" y="612" width="220" height="22" rx="11" /><rect x="220" y="648" width="160" height="16" rx="8" /><rect x="220" y="676" width="110" height="16" rx="8" /></g>
      </g>
    </>
  ),
};

export default function Windows({ projects }: { projects: PortfolioProject[] }) {
  return (
    <ul className="windows">
      {projects.map((project) => (
        <li key={project.slug} className={`window window-${project.slug}`}>
          <Link href={`/projects/${project.slug}`}>
            <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{scenes[project.slug]}</svg>
            <span className="window-text">
              <strong>{project.title}</strong>
              <span>{project.summary}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
