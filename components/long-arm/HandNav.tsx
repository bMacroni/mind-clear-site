"use client";

import { useEffect, useState, type CSSProperties } from "react";

// The homepage menu: Mango's other hand, one finger per section.
const FINGERS = [
  { id: "dump", label: "Dump", name: "Brain Dump", height: 128, lean: -9 },
  { id: "focus", label: "Focus", name: "Today's Focus", height: 150, lean: -3 },
  { id: "stuck", label: "Stuck?", name: "Stuck? Get help starting", height: 160, lean: 1 },
  { id: "late", label: "Missed", name: "Missed a due date", height: 150, lean: 5 },
  { id: "why", label: "Why", name: "Why this exists", height: 120, lean: 13 },
];

export function HandNav() {
  // On phones the hand sinks to its fingertips while reading down the page.
  const [ducked, setDucked] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - last) < 6) return;
      setDucked(window.scrollY > last && window.scrollY > 80);
      last = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className="la-nav" data-arm-nav data-ducked={ducked || undefined} aria-label="Main">
      {FINGERS.map((f) => (
        <a
          key={f.id}
          href={`#${f.id}`}
          title={f.name}
          style={{ "--h": `${f.height}px`, "--a": `${f.lean}deg` } as CSSProperties}
          onFocus={() => setDucked(false)}
        >
          {f.label}
        </a>
      ))}
    </nav>
  );
}
