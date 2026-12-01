import Image from "next/image";
import Link from "next/link";

import { Hero } from "@/components/hero";
import { LeadershipShowcase } from "@/components/leadership-showcase";
import { ProjectsShowcase } from "@/components/projects-showcase";
import { ScheduleShowcase } from "@/components/schedule-showcase";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { getUpcomingCalendarEvents } from "@/lib/calendar";
import { leadership } from "@/lib/leadership";
import { getProjects } from "@/lib/projects";

export const revalidate = 3600;

export default async function HomePage() {
  const [scheduleEvents, projects] = await Promise.all([
    getUpcomingCalendarEvents(),
    getProjects(),
  ]);

  return (
    <>
      <Hero />

      <section id="about" className="border-t border-[var(--utoss-border)]">
        <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <SectionHeading
            index="01"
            label="About us"
            title="U of T's first student club dedicated to open source."
            description="Our goal is to foster future open source leaders and give students the room to thrive in the open source community."
          />

          <div className="mt-14 max-w-3xl space-y-6 text-base leading-8 text-[var(--utoss-muted)]">
            <p>
              UTOSS is a student-run open source community at the University of
              Toronto. We build both software and hardware in public, and we
              create space for students to learn, contribute to real projects,
              and grow through mentorship, workshops, and hands-on experience.
            </p>
            <p>
              There is no application and no interview. Members start by
              showing up, picking a team, and making meaningful contributions.
              Everything we ship is open, and everyone is welcome to learn
              alongside us.
            </p>
            <div className="pt-2">
              <Button variant="outline" asChild>
                <Link href="#projects">
                  Explore our projects
                  <span aria-hidden="true">→</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="projects" className="border-t border-[var(--utoss-border)]">
        <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              index="02"
              label="Projects"
              title="Work that ships in public."
              description="Open any project for the full brief, current stack, and a contributing guide — all without leaving this page."
            />
          </div>

          <div className="mt-14">
            <ProjectsShowcase projects={projects} />
          </div>
        </div>
      </section>

      <section
        id="community"
        className="border-t border-[var(--utoss-border)]"
      >
        <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <SectionHeading
            index="03"
            label="Community"
            title="The people behind UTOSS."
            description="Student leaders guide our teams, projects, and community work."
          />

          <div className="mt-14">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h3 className="u-heading-sm">Leadership</h3>
              <span className="text-xs uppercase tracking-[0.18em] text-[var(--utoss-muted)]">
                {leadership.length} profiles
              </span>
            </div>
            <div className="mt-6">
              <LeadershipShowcase leadership={leadership} />
            </div>
          </div>
        </div>
      </section>

      <section id="schedule" className="border-t border-[var(--utoss-border)]">
        <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <SectionHeading
            index="04"
            label="Schedule"
            title="Show up, build, repeat."
            description="Weekly meetings, workshops, design jams, and demo days. Events are open to everyone, whether you have contributed before or not."
          />

          <div className="mt-12">
            <ScheduleShowcase events={scheduleEvents} />
          </div>
        </div>
      </section>

      <section id="join" className="border-t border-[var(--utoss-border)]">
        <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[28px] bg-black text-white">
            <div
              aria-hidden="true"
              className="u-grid-lines pointer-events-none absolute inset-0 opacity-60"
            />
            <div className="relative p-8 md:p-14 lg:p-16">
              <div>
                <p className="u-label u-label-inverse">Join us</p>
                <h2 className="mt-5 max-w-xl text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
                  No application. No interviews. Everyone is welcome.
                </h2>
                <p className="mt-5 max-w-lg text-sm leading-7 text-white/60 md:text-base">
                  Start by showing up and contributing to work you care about.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
                    Join now
                  </Link>
                  <Link
                    href="mailto:utoss.execs@gmail.com"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 px-7 text-sm font-medium text-white transition-colors hover:border-white/60 hover:bg-white/5"
                  >
                    Email the execs
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
