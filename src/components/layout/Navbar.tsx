"use client";
/**
 * Navbar.tsx
 * Sticky glass navigation bar.
 *  - Highlights the section currently in view (IntersectionObserver → sectionStore).
 *  - Smooth-scrolls via Lenis; real #hash links keep it working without JS.
 *  - Collapses into an accessible menu on small screens.
 *  - Gains a stronger glass background once the page is scrolled.
 */

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { profile } from "@/data/resume";
import { scrollToId } from "@/lib/lenis";
import { getActiveSection, setActiveSection, subscribeActiveSection } from "@/lib/sectionStore";
import { navItems } from "@/lib/site";

export default function Navbar() {
  const active = useSyncExternalStore(subscribeActiveSection, getActiveSection, () => "top");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);

  /* ── Animated active indicator: one bar that glides to the active link ── */
  useEffect(() => {
    const place = () => {
      const bar = indicator.current;
      const link = list.current?.querySelector<HTMLElement>(`a[data-id="${active}"]`);
      if (!bar) return;
      if (!link) {
        bar.style.opacity = "0";
        return;
      }
      bar.style.opacity = "1";
      bar.style.width = `${link.offsetWidth - 28}px`;
      bar.style.transform = `translateX(${link.offsetLeft + 14}px)`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  /* ── Track which section is in view ─────────────────────────────────── */
  useEffect(() => {
    const ids = ["top", ...navItems.map((n) => n.id)];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    // A section counts as "active" when it crosses the middle band of the viewport.
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveSection(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));

    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  /** Smooth-scroll instead of jumping; keeps the #hash in the URL. */
  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      {/* Soft fade so content scrolling underneath never shows in the gap above the pill. */}
      <div
        aria-hidden
        className="from-pearl via-pearl/85 pointer-events-none absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b to-transparent"
      />
      <nav
        aria-label="Primary"
        className={`mx-auto flex max-w-[96rem] items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-500 ${
          scrolled ? "nav-frosted nav-frosted--scrolled" : "nav-frosted"
        }`}
      >
        {/* Logo mark */}
        <a
          href="#top"
          onClick={(e) => go(e, "top")}
          className="flex items-center gap-2.5"
          aria-label="Back to top"
        >
          <span className="from-electric via-cyan to-violet font-display grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br text-sm font-bold text-white shadow-[var(--shadow-glow)]">
            SA
          </span>
          <span className="font-display hidden text-sm font-semibold tracking-tight lg:block">
            {profile.name}
          </span>
        </a>

        {/* Desktop links */}
        <ul ref={list} className="relative hidden items-center gap-1 md:flex">
          <span ref={indicator} aria-hidden className="nav-indicator" />
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                data-id={item.id}
                onClick={(e) => go(e, item.id)}
                aria-current={active === item.id ? "true" : undefined}
                className={`relative block rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active === item.id ? "text-electric" : "hover:text-ink text-slate-600"
                }`}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link href="/resume" className="btn-primary hidden !px-5 !py-2 sm:inline-flex">
            Resume
          </Link>
          {/* Mobile menu toggle */}
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-xl md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-5">
              <span
                className={`bg-ink absolute left-0 h-0.5 w-5 transition-all ${open ? "top-1.5 rotate-45" : "top-0"}`}
              />
              <span
                className={`bg-ink absolute left-0 h-0.5 w-5 transition-all ${open ? "top-1.5 -rotate-45" : "top-3"}`}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile menu panel */}
      {open && (
        <ul
          id="mobile-menu"
          className="mobile-menu glass mx-auto mt-2 max-w-[96rem] rounded-2xl p-2 md:hidden"
        >
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => go(e, item.id)}
                className={`block rounded-xl px-4 py-3 text-sm font-medium ${
                  active === item.id ? "bg-electric/10 text-electric" : "text-slate-700"
                }`}
              >
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/resume" className="block rounded-xl px-4 py-3 text-sm font-medium text-slate-700">
              Resume (plain text)
            </Link>
          </li>
        </ul>
      )}
    </header>
  );
}
