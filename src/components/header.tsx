"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Projects" },
  { href: "#community", label: "Community" },
  { href: "#schedule", label: "Schedule" },
  { href: "#join", label: "Join" },
];

const socials = [
  {
    href: "https://github.com/UTOSS",
    label: "GitHub",
    icon: "/GitHub_Invertocat_White_Clearspace.svg",
  },
  {
    href: "https://discord.gg/D6qvPnS6UE",
    label: "Discord",
    icon: "/Discord-Symbol-Blurple.svg",
  },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("hero");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");

    const onScroll = () => {
      const scrollPosition = window.scrollY;
      const threshold = hero
        ? hero.offsetTop + hero.offsetHeight - 250
        : window.innerHeight * 0.8;
      const isScrolled = scrollPosition > threshold;

      setScrolled(isScrolled);
      document.body.classList.toggle("scrolled", isScrolled);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.body.classList.remove("scrolled");
    };
  }, []);

  useEffect(() => {
    const sections = navLinks
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((section): section is HTMLElement => section !== null);
    const hero = document.getElementById("hero");

    if (hero) sections.unshift(hero);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible) setActive(visible.target.id);
      },
      {
        rootMargin: "-38% 0px -52% 0px",
        threshold: [0, 0.2, 0.5, 1],
      },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktopQuery.matches) setMenuOpen(false);
    };

    desktopQuery.addEventListener("change", closeOnDesktop);
    return () => desktopQuery.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    // Browsers ignore a second click on a hash that is already active. This
    // keeps every in-page link working after the user scrolls away and back.
    const handleHashClick = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor || anchor.target === "_blank") return;

      const href = anchor.getAttribute("href");
      if (!href || href === "#" || window.location.hash !== href) return;

      const section = document.getElementById(href.slice(1));
      if (!section) return;

      event.preventDefault();
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    document.addEventListener("click", handleHashClick);
    return () => document.removeEventListener("click", handleHashClick);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500",
        scrolled || menuOpen
          ? "border-[var(--utoss-border)] bg-[var(--utoss-header-bg)] backdrop-blur-xl"
          : "border-transparent bg-[var(--utoss-header-bg)] backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 md:h-[72px] md:px-6">
        <Link
          href="#hero"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-3"
          aria-label="UTOSS home"
        >
          <Image
            src="/logo.svg"
            alt=""
            width={30}
            height={30}
            className="u-mark h-8 w-8"
            priority
          />
          <span className="flex flex-col leading-none">
            <span className="text-sm font-semibold tracking-[0.16em]">
              UTOSS
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
            {navLinks.map((link) => {
              const isActive = active === link.href.slice(1);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setActive(link.href.slice(1))}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "relative py-2 text-[13px] font-medium transition-colors",
                    isActive
                      ? "text-[var(--utoss-text)]"
                      : "text-[var(--utoss-muted)] hover:text-[var(--utoss-text)]",
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "absolute inset-x-0 -bottom-0.5 h-px origin-left bg-current transition-transform duration-300",
                      isActive ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-1 border-l border-[var(--utoss-border)] pl-5 sm:flex">
            {socials.map((social) => (
              <Link
                key={social.href}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="rounded-full p-2 opacity-70 transition-opacity hover:opacity-100"
              >
                <Image
                  src={social.icon}
                  alt=""
                  width={16}
                  height={16}
                  className="u-mark h-4 w-4"
                />
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center lg:hidden"
          >
            <span className="relative block h-3 w-5">
              <span
                className={cn(
                  "absolute left-0 top-0 h-px w-5 bg-[var(--utoss-text)] transition-transform duration-300",
                  menuOpen ? "translate-y-[5px] rotate-45" : "",
                )}
              />
              <span
                className={cn(
                  "absolute bottom-0 left-0 h-px w-5 bg-[var(--utoss-text)] transition-transform duration-300",
                  menuOpen ? "-translate-y-[6px] -rotate-45" : "",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={cn(
          "absolute inset-x-0 top-full h-[calc(100svh-4rem)] overflow-y-auto border-b border-[var(--utoss-border)] bg-[var(--utoss-bg)] transition-all duration-300 md:h-[calc(100svh-4.5rem)] lg:hidden",
          menuOpen
            ? "pointer-events-auto visible translate-y-0 opacity-100"
            : "pointer-events-none invisible -translate-y-3 opacity-0",
        )}
      >
        <nav
          className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5 py-4"
          aria-label="Mobile"
        >
          {navLinks.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => {
                setActive(link.href.slice(1));
                setMenuOpen(false);
              }}
              className="flex items-center justify-between border-b border-[var(--utoss-border)] py-4 last:border-b-0"
            >
              <span className="text-lg font-medium">{link.label}</span>
              <span className="text-[10px] tracking-[0.2em] text-[var(--utoss-muted)]">
                {String(index + 1).padStart(2, "0")}
              </span>
            </Link>
          ))}

          <div className="mt-auto flex items-center justify-between gap-5 border-t border-[var(--utoss-border)] py-6">
            <div className="flex items-center gap-5">
              {socials.map((social) => (
                <Link
                  key={social.href}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="u-link text-xs uppercase tracking-[0.18em] text-[var(--utoss-muted)]"
                >
                  {social.label}
                </Link>
              ))}
            </div>
            <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--utoss-muted)]">
              U of T
            </span>
          </div>
        </nav>
      </div>
    </header>
  );
}
