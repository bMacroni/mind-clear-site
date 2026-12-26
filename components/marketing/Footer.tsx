// components/marketing/Footer.tsx
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/notebook", label: "Notebook" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/delete-account", label: "Delete Account" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || status === "loading") return;
    setStatus("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
        setErrorMsg(data.error ?? "Something went wrong. Try again.");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Something went wrong. Try again.");
    }
  }

  return (
    <footer
      className="bg-ink px-6 py-14 font-sans text-cream"
    >
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-display text-4xl leading-none tracking-tight md:text-6xl">Mind Clear</p>
            <p className="mt-3 text-lg">For brains that work differently.</p>
          </div>

          {/* iOS waitlist */}
          <div className="w-full md:w-[340px] md:shrink-0">
            <p
              className="mb-4 font-bold"
            >
              iOS coming soon
            </p>
            <p className="mb-4">
              Get notified when Mind Clear lands on iPhone.
            </p>
            {status === "success" ? (
              <p role="status">
                You're on the list. We'll let you know.
              </p>
            ) : (
              <form onSubmit={handleSubmit} className="relative">
                <label htmlFor="waitlist-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="waitlist-email"
                  type="email"
                  required
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border-2 border-cream bg-transparent py-3 pl-4 pr-14 text-base text-cream placeholder:text-cream/70 focus:outline-none focus-visible:ring-4 focus-visible:ring-riso-yellow"
                />
                <button
                  type="submit"
                  aria-label="Join the iOS waitlist"
                  disabled={status === "loading"}
                  className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-md bg-gold text-ink transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-4 focus-visible:outline-riso-yellow"
                >
                  {status === "loading" ? (
                    <Loader2 size={18} strokeWidth={2.5} className="animate-spin" />
                  ) : (
                    <ArrowRight size={18} strokeWidth={2.5} />
                  )}
                </button>
                {status === "error" && (
                  <p role="alert" className="mt-2 text-sm font-bold text-riso-yellow">
                    {errorMsg}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* On the homepage the hand menu sits at the right of this row. */}
        <div className="mt-10 border-t-2 border-cream/20 pt-6 md:mt-12">
          <nav aria-label="Footer">
            <ul className="flex flex-col gap-x-7 gap-y-1 sm:flex-row sm:flex-wrap">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-block py-2 font-bold underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-4 focus-visible:outline-riso-yellow"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-3 text-sm">© 2026 Mind Clear. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
