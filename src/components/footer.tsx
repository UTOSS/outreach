import Image from "next/image";
import Link from "next/link";

import { ThemeSwitcher } from "@/components/theme-toggle";

const socials = [
  { href: "https://www.linkedin.com/company/utoss/", label: "LinkedIn" },
  { href: "https://www.instagram.com/ut_oss", label: "Instagram" },
  { href: "mailto:utoss.execs@gmail.com", label: "Email" },
  { href: "https://github.com/UTOSS", label: "GitHub" },
  { href: "https://discord.gg/D6qvPnS6UE", label: "Discord" },
];

export function Footer() {
  return (
    <footer className="border-t border-[var(--utoss-border)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <Link href="#hero" className="flex items-center gap-3">
            <Image
              src="/logo.svg"
              alt=""
              width={28}
              height={28}
              className="u-mark h-7 w-7"
            />
            <span className="text-sm font-semibold tracking-[0.16em]">
              UTOSS
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-[var(--utoss-muted)]">
            University of Toronto Open Source Students. Building the open future.
          </p>
        </div>

        <div className="flex flex-col gap-5 md:items-end">
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {socials.map((social) => (
              <Link
                key={social.href}
                href={social.href}
                target={social.href.startsWith("http") ? "_blank" : undefined}
                rel={social.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="u-link text-[var(--utoss-muted)] hover:text-[var(--utoss-text)]"
              >
                {social.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--utoss-muted)]">
            <ThemeSwitcher />
            <span>&copy; {new Date().getFullYear()} UTOSS</span>
            <span aria-hidden="true">/</span>
            <Link href="#hero" className="u-link">
              Back to top
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
