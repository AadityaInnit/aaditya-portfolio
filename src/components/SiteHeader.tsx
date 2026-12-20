"use client";

import { useEffect, useState } from "react";
import { useTheme, type Theme } from "@/lib/useTheme";
import { useWriting } from "./writing/WritingContext";

const links = [
  { href: "#work", label: "Work" },
  { href: "#laboratory", label: "Laboratory" },
  { href: "#curriculum", label: "Curriculum" },
  { href: "#contact", label: "Contact" },
];

function ThemeToggle() {
  const theme = useTheme();
  const next: Theme = theme === "light" ? "dark" : "light";
  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem("theme", next); } catch {}
      }}
      className="group inline-flex items-center gap-2 font-sans text-[0.72rem] uppercase tracking-[0.2em] text-muted hover:text-accent"
      aria-label={theme ? `Switch to ${next} theme` : "Toggle theme"}
    >
      <span aria-hidden className="relative inline-block h-3.5 w-3.5 rounded-full border border-current">
        <span className="absolute inset-0 rounded-full bg-current [clip-path:inset(0_0_0_50%)]" />
      </span>
      <span className="hidden sm:inline" suppressHydrationWarning>{theme === "light" ? "Lux" : theme === "dark" ? "Umbra" : ""}</span>
    </button>
  );
}

export function SiteHeader() {
  const { open } = useWriting();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkCls = "font-sans text-[0.72rem] uppercase tracking-[0.2em] text-muted transition-colors hover:text-accent";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-300 ${
        scrolled || menu ? "border-b border-rule bg-bg/88 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-5 md:px-10">
        <a href="#top" className="font-display text-xl tracking-wide text-ink" aria-label="Aaditya Vichare, back to top">
          A<span className="text-accent">·</span>V
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {links.map((l) => <a key={l.href} href={l.href} className={linkCls}>{l.label}</a>)}
          <button type="button" onClick={() => open()} className={linkCls}>Writing</button>
          <span className="h-4 w-px bg-rule" aria-hidden />
          <ThemeToggle />
        </nav>

        <div className="flex items-center gap-5 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenu((m) => !m)}
            aria-expanded={menu}
            aria-controls="mobile-menu"
            className="font-sans text-[0.72rem] uppercase tracking-[0.2em] text-muted"
          >
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {menu && (
        <nav id="mobile-menu" aria-label="Primary" className="border-t border-rule px-5 pb-6 pt-4 md:hidden">
          <ul className="space-y-4">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setMenu(false)} className="font-display text-2xl">{l.label}</a>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => { setMenu(false); open(); }} className="font-display text-2xl">Writing</button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
