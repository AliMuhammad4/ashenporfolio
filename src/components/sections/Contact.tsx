"use client";
/**
 * Contact.tsx
 * Contact section: glass form + quick actions.
 *  - No backend: submitting opens the visitor's email app with a pre-filled
 *    message (mailto:). Swap `handleSubmit` for an API route / Formspree later if wanted.
 *  - "Copy email" copies to the clipboard with visible + screen-reader feedback.
 *  - Decorative floating glass orbs (pure CSS) beside the form.
 */

import { useState } from "react";
import MagneticButton from "@/components/ui/MagneticButton";
import SectionHeading from "@/components/ui/SectionHeading";
import { profile } from "@/data/resume";

export default function Contact() {
  const [copied, setCopied] = useState(false);

  /** Builds a mailto: link from the form fields and opens it. */
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const message = String(data.get("message") ?? "");
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  /** Copies the email address and shows "Copied!" for 2 s. */
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const field =
    "w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-ink placeholder:text-slate-400 outline-none transition focus:border-electric focus:ring-4 focus:ring-electric/15";

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative mx-auto max-w-[96rem] scroll-mt-24 px-6 py-28"
    >
      <SectionHeading
        id="contact-title"
        index="06"
        eyebrow="Contact"
        title="Let's build something"
        accent="remarkable."
        intro="Open to senior engineering and technical leadership roles. The fastest way to reach me is email or LinkedIn."
      />

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        {/* ── Form ─────────────────────────────────────────────── */}
        <form data-reveal onSubmit={handleSubmit} className="glass grid gap-4 rounded-3xl p-7 sm:p-9">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Name
              <input name="name" required autoComplete="name" className={field} placeholder="Your name" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                className={field}
                placeholder="you@company.com"
              />
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            Message
            <textarea
              name="message"
              required
              rows={5}
              className={field}
              placeholder="Tell me about the role or project…"
            />
          </label>
          <div className="pt-2">
            <MagneticButton>
              <button type="submit" className="btn-primary">
                Send message <span aria-hidden>↗</span>
              </button>
            </MagneticButton>
          </div>
        </form>

        {/* ── Quick actions + floating ornament ───────────────── */}
        <div data-reveal data-reveal-delay="0.1" className="relative flex flex-col justify-center gap-4">
          <div
            aria-hidden
            className="from-cyan/40 to-violet/40 pointer-events-none absolute -top-6 right-4 h-28 w-28 animate-[float-slow_7s_ease-in-out_infinite] rounded-full border border-white bg-gradient-to-br blur-[1px] backdrop-blur-xl"
          />
          <div
            aria-hidden
            className="from-electric/40 to-cyan/30 pointer-events-none absolute right-24 bottom-0 h-14 w-14 animate-[float-slow_5s_ease-in-out_infinite_reverse] rounded-full border border-white bg-gradient-to-br"
          />

          <div className="glass relative rounded-3xl p-7">
            <p className="text-muted text-sm">Email</p>
            <a
              href={`mailto:${profile.email}`}
              className="font-display text-ink hover:text-electric mt-1 block text-lg font-semibold break-all"
            >
              {profile.email}
            </a>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={copyEmail} className="glass btn-ghost !px-5 !py-2.5">
                {copied ? "Copied!" : "Copy email"}
              </button>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="glass btn-ghost !px-5 !py-2.5"
              >
                LinkedIn ↗
              </a>
            </div>
            {/* Announce the copy result to screen readers */}
            <p aria-live="polite" className="sr-only">
              {copied ? "Email address copied to clipboard" : ""}
            </p>
          </div>

          <div className="glass relative rounded-3xl p-7">
            <p className="text-muted text-sm">Based in</p>
            <p className="font-display text-ink mt-1 text-lg font-semibold">{profile.location}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
