import Image from "next/image";
import Link from "next/link";

export function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-black text-white"
    >
      <div
        aria-hidden="true"
        className="u-grid-lines pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-1/4 top-1/4 h-[36rem] w-[36rem] rounded-full bg-white/[0.04] blur-3xl"
      />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-6 pb-16 pt-32 text-center md:pt-36">
        <div
          className="u-rise flex h-[88px] w-[88px] items-center justify-center md:h-36 md:w-36"
          style={{ animationDelay: "0.05s" }}
        >
          <Image
            src="/logo.svg"
            alt="UTOSS logo"
            width={96}
            height={96}
            priority
            className="h-12 w-12 md:h-20 md:w-20"
          />
        </div>

        <p
          className="u-label u-label-inverse u-rise mt-8"
          style={{ animationDelay: "0.15s" }}
        >
          University of Toronto Open Source Students
        </p>

        <h1
          className="u-rise mt-5 max-w-5xl text-[clamp(3.1rem,9vw,7.5rem)] font-semibold leading-[0.94] tracking-[-0.06em]"
          style={{ animationDelay: "0.25s" }}
        >
          Welcome to UTOSS.
        </h1>

        <p
          className="u-rise mt-6 text-xl font-light tracking-tight text-white/75 md:text-3xl"
          style={{ animationDelay: "0.35s" }}
        >
          Building the Open Future.
        </p>

        <div
          className="u-rise mt-10 flex flex-col items-center gap-3 sm:flex-row"
          style={{ animationDelay: "0.45s" }}
        >
          <Link
            href="https://discord.gg/D6qvPnS6UE"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#5865F2] px-7 text-sm font-medium text-white transition-colors hover:bg-[#4752c4]"
          >
            <Image
              src="/Discord-Symbol-Blurple.svg"
              alt=""
              width={18}
              height={18}
              className="h-[18px] w-[18px] brightness-0 invert"
            />
            Join UTOSS
          </Link>
          <Link
            href="#projects"
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 px-7 text-sm font-medium text-white transition-colors hover:border-white/60 hover:bg-white/5"
          >
            Explore projects
          </Link>
        </div>
      </div>

      <div className="relative border-t border-white/15">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center px-6 py-6 text-xs uppercase tracking-[0.22em] text-white/45">
          <Link
            href="#projects"
            className="group flex items-center gap-3 transition-colors hover:text-white"
          >
            Scroll to explore
            <span className="inline-block transition-transform group-hover:translate-y-1">
              ↓
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
