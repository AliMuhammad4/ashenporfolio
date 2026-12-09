"use client";
/**
 * Contact.tsx  (v8)
 * Three premium contact rows — Email, LinkedIn, Mobile / WhatsApp — with
 * large, elegant type. Each row has its primary link plus a copy-to-clipboard
 * button (visible + screen-reader feedback). No form: these three channels
 * are the fastest way to reach him.
 */

import { useState } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import { profile } from "@/data/resume";

interface Channel {
  id: string;
  label: string;
  value: string;
  /** Text copied to the clipboard. */
  copy: string;
  href: string;
  external?: boolean;
  icon: React.ReactNode;
  /** Secondary action (e.g. WhatsApp). */
  extra?: { label: string; href: string };
  accent: string;
}

const linkedinHandle = profile.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const CHANNELS: Channel[] = [
  {
    id: "email",
    label: "Email",
    value: profile.email,
    copy: profile.email,
    href: `mailto:${profile.email}`,
    accent: "#3B82F6",
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="M4 7l8 6 8-6" />
      </svg>
    ),
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    value: linkedinHandle,
    copy: profile.linkedin,
    href: profile.linkedin,
    external: true,
    accent: "#0A66C2",
    icon: (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden>
        <path d="M6.94 8.5H3.56V20h3.38V8.5zM5.25 3a1.97 1.97 0 100 3.94 1.97 1.97 0 000-3.94zM20.44 13.2c0-3.06-1.63-4.94-4.25-4.94-1.5 0-2.5.81-2.94 1.56V8.5H9.88V20h3.37v-6.06c0-1.5.56-2.69 2.06-2.69s1.75 1.38 1.75 2.81V20h3.38v-6.8z" />
      </svg>
    ),
  },
  {
    id: "phone",
    label: "Mobile / WhatsApp",
    value: profile.phone,
    copy: profile.phone,
    href: `tel:+${profile.phoneDigits}`,
    accent: "#10B981",
    extra: { label: "WhatsApp", href: `https://wa.me/${profile.phoneDigits}` },
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
        <path d="M11 18.5h2" />
      </svg>
    ),
  },
];

export default function Contact() {
  const [copied, setCopied] = useState<string | null>(null);

  /** Copies a value and shows "Copied" for 2 s. */
  const copy = async (c: Channel) => {
    try {
      await navigator.clipboard.writeText(c.copy);
      setCopied(c.id);
      window.setTimeout(() => setCopied((cur) => (cur === c.id ? null : cur)), 2000);
    } catch {
      window.location.assign(c.href);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative mx-auto max-w-[96rem] scroll-mt-24 px-6 pt-28 pb-16"
    >
      <SectionHeading
        id="contact-title"
        index="06"
        eyebrow="Contact"
        title="Let's build something"
        accent="remarkable."
        intro="Open to senior engineering, solution architecture and delivery leadership roles. Reach me directly on any of these."
      />

      <ul className="grid gap-5 lg:grid-cols-3" data-stagger="0.1">
        {CHANNELS.map((c) => (
          <li
            key={c.id}
            data-reveal
            className="contact-card glass spotlight group relative flex flex-col overflow-hidden rounded-[1.75rem] p-7 sm:p-8"
            style={{ ["--accent" as string]: c.accent }}
          >
            <div className="flex items-center justify-between gap-4">
              <span aria-hidden className="contact-card__icon">
                {c.icon}
              </span>
              <button
                type="button"
                onClick={() => copy(c)}
                className="contact-card__copy"
                aria-label={`Copy ${c.label}`}
              >
                {copied === c.id ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="eyebrow mt-8 !text-slate-500">{c.label}</p>
            <a
              href={c.href}
              {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="contact-card__value font-display"
            >
              {c.value}
              {c.external && <span className="sr-only"> (opens in a new tab)</span>}
            </a>
            <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-7 text-sm font-semibold">
              <a
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="contact-card__action"
              >
                {c.id === "email" ? "Send an email" : c.id === "linkedin" ? "View profile" : "Call"}
                <span aria-hidden> →</span>
              </a>
              {c.extra && (
                <a
                  href={c.extra.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-card__action"
                >
                  {c.extra.label}
                  <span aria-hidden> →</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
      {/* Announce copy results to screen readers */}
      <p aria-live="polite" className="sr-only">
        {copied ? `${CHANNELS.find((c) => c.id === copied)?.label} copied to clipboard` : ""}
      </p>
      <p data-reveal className="text-muted mt-8 text-sm">
        Based in {profile.location}.
      </p>
    </section>
  );
}
