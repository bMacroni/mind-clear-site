"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { GooglePlayButton } from "../marketing/GooglePlayButton";
import { HandNav } from "./HandNav";
import { INK, MangoHand, MangoHead, ORANGE } from "./Mango";
import { useLongArm, type Rig } from "./useLongArm";
import "./long-arm.css";

// The homepage. Mango hangs from the top of the page and reaches one very long
// arm down through every section. The sections are ordinary server-rendered
// markup; useLongArm measures them and routes the arm between them.
// [data-arm="slot"] marks the spot in each section the arm works around.

const THOUGHTS = [
  { text: "Call the dentist", sorted: "Tomorrow", x: "10%", y: "20px", r: "-9deg" },
  { text: "Mom's birthday", sorted: "Goal: plan something nice", x: "34%", y: "300px", r: "7deg" },
  { text: "that email. THAT email", sorted: "Today, 10 minutes", x: "-6%", y: "150px", r: "5deg" },
  { text: "laundry again", sorted: "Routine, Sundays", x: "30%", y: "430px", r: "-12deg" },
  { text: "why is the car making a noise", sorted: "This week", x: "6%", y: "240px", r: "11deg" },
];

const PILE = [
  { text: "Renew the passport", x: "-14%", y: "-96px", r: "-13deg" },
  { text: "Reply to the group chat", x: "16%", y: "-60px", r: "9deg" },
  { text: "Fix the squeaky door", x: "-8%", y: "100px", r: "8deg" },
  { text: "Return that parcel", x: "12%", y: "70px", r: "-7deg" },
];

const STEPS = ["Open the laptop", "Find last year's return", "Write down what's missing", "Stop there. That counts."];

const CHEERS = ["Woo! Look at you go.", "Happy dance!", "Best hand on the internet.", "OK, now go do one small thing."];

const vars = (values: Record<string, string | number>) => values as CSSProperties;

export default function LongArm() {
  const world = useRef<HTMLDivElement>(null);
  const rig = useRef<Rig | null>(null);
  const [still, setStill] = useState(false);
  const [untied, setUntied] = useState(false);
  const [fives, setFives] = useState(0);
  const [cheering, setCheering] = useState(false);

  useLongArm({ world, still, untied, fives }, rig);

  // Follow the device's reduced-motion setting, including changes to it.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const follow = () => setStill(query.matches);
    follow();
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);

  useEffect(() => {
    if (fives === 0) return;
    setCheering(true);
    const timer = setTimeout(() => setCheering(false), 1900);
    return () => clearTimeout(timer);
  }, [fives]);

  return (
    <div className={still ? "la la-still" : "la"}>
      <main ref={world} className="la-world">
        <svg className="la-arm la-arm-back" aria-hidden="true">
          <g data-arm="shadow" fill="none" />
          <g data-arm="limb" fill="none" />
          <g data-arm="mango">
            <g data-arm="hold" fill="none">
              <path stroke={INK} />
              <path stroke={ORANGE} />
            </g>
            <MangoHead />
          </g>
        </svg>

        <section id="hero" className="la-section la-hero" aria-labelledby="hero-heading">
          <div className="la-top">
            <Link href="/" className="la-wordmark">Mind Clear</Link>
            <Link href="/notebook" className="la-toplink">Notebook</Link>
          </div>
          <div className="la-text">
            <h1 id="hero-heading">Clear your head.</h1>
            <p>
              Dump everything on your mind. Mind Clear turns it into a plan, and Mango reaches down to
              help.
            </p>
            <GooglePlayButton height={62} />
            <small>Free on Android, with a 21-day premium trial. iPhone is coming.</small>
          </div>
        </section>

        <section id="dump" className="la-section" aria-labelledby="dump-heading">
          <div className="la-text">
            <h2 id="dump-heading">Dump everything. Get a plan.</h2>
            <p>
              Type whatever's swirling in your head, in any order. Worries count. Mind Clear reads the
              mess and turns it into goals, tasks and routines.
            </p>
          </div>
          <ul className="la-slot" data-arm="slot">
            {THOUGHTS.map((t, i) => (
              <li key={t.text} className="la-card" style={vars({ "--i": i, "--x": t.x, "--y": t.y, "--r": t.r })}>
                {t.text}
                <span>{t.sorted}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="focus" className="la-section la-flip" aria-labelledby="focus-heading">
          <div className="la-text">
            <h2 id="focus-heading">One task. Right now. That's all.</h2>
            <p>
              Mind Clear helps you land on one thing and lets the rest drop out of view. Finish it, then
              see what's next.
            </p>
          </div>
          <div className="la-slot" data-arm="slot">
            <div aria-hidden="true">
              {PILE.map((t) => (
                <div key={t.text} className="la-card" style={vars({ "--x": t.x, "--y": t.y, "--r": t.r })}>
                  {t.text}
                </div>
              ))}
            </div>
            <div className="la-card la-one">
              Reply to Marcus
              <span>Today. About 10 minutes.</span>
            </div>
          </div>
        </section>

        <section
          id="stuck"
          className={untied ? "la-section la-untied" : "la-section"}
          aria-labelledby="stuck-heading"
        >
          <div className="la-text">
            <h2 id="stuck-heading">Can't start? You're just in a knot.</h2>
            <p>Tap "I'm stuck" on any task. It gets split into steps small enough to actually begin.</p>
            <button
              type="button"
              className="la-button"
              aria-expanded={untied}
              aria-controls="stuck-steps"
              onClick={() => setUntied(!untied)}
            >
              {untied ? "Tie it again" : "I'm stuck"}
            </button>
          </div>
          <div className="la-slot" data-arm="slot">
            <ol id="stuck-steps">
              {STEPS.map((step, i) => (
                <li key={step} className="la-card" style={vars({ "--i": i })}>{step}</li>
              ))}
            </ol>
          </div>
        </section>

        <section id="late" className="la-section" aria-labelledby="late-heading">
          <div className="la-text">
            <h2 id="late-heading">Missed it? It just moves.</h2>
            <p>Miss a due date and Mind Clear quietly finds an open day. Nothing piles up behind you.</p>
          </div>
          <div className="la-week" data-arm="slot">
            <div className="la-days">
              {["Tue", "Wed", "Thu", "Fri"].map((day) => <div key={day}>{day}</div>)}
            </div>
            <div className="la-dragged" data-arm="dragged">
              <div className="la-card">
                Book the car service
                <span data-arm="dragged-note">Was Tuesday</span>
              </div>
            </div>
          </div>
        </section>

        <section id="why" className="la-section la-flip" aria-labelledby="why-heading">
          <div className="la-text">
            <h2 id="why-heading">I built the app I needed.</h2>
            <p>
              I spent years not knowing why my brain worked the way it did. When my daughter was born, I
              couldn't ignore it anymore.
            </p>
            <p>
              I tried every productivity app I could find. They were all built for brains that work
              differently than mine. So I built one for myself. Now that it's actually helping, I want to
              share it.
            </p>
            <p><strong>Brian, founder</strong></p>
          </div>
          <div className="la-slot" data-arm="slot" />
        </section>

        <section id="end" className="la-section" aria-labelledby="end-heading">
          <div className="la-text">
            <h2 id="end-heading">That was a long arm. This is a short step.</h2>
            <p>Free to download. 21 days of premium, no payment upfront.</p>
            <GooglePlayButton height={62} />
            <small>
              Premium covers the AI features: Brain Dump, goal planning and the stuck-task helper.
            </small>
          </div>
          <div className="la-slot" data-arm="slot">
            <button type="button" className="la-five" aria-label="High five Mango" onClick={() => setFives(fives + 1)} />
            <p className="la-cheer" data-show={cheering || undefined} role="status">
              {fives > 0 ? CHEERS[(fives - 1) % CHEERS.length] : ""}
            </p>
          </div>
        </section>

        <svg className="la-arm la-arm-front" aria-hidden="true">
          <g data-arm="hand"><MangoHand /></g>
        </svg>
      </main>
      <HandNav />
      <button type="button" className="la-pause" onClick={() => setStill(!still)}>
        {still ? "Move again" : "Hold still"}
      </button>
    </div>
  );
}
