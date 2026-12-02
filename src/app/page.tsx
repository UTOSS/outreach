import Image from "next/image";
import Link from "next/link";

import { Hero } from "@/components/hero";
import { ProjectsShowcase } from "@/components/projects-showcase";
import { ScheduleShowcase } from "@/components/schedule-showcase";
import { SectionHeading } from "@/components/section-heading";
import { getUpcomingCalendarEvents } from "@/lib/calendar";
import { getProjects } from "@/lib/projects";

export const revalidate = 300;

export default async function HomePage() {
  const scheduleInitialDate = new Date().toISOString();
  const [scheduleEvents, projects] = await Promise.all([
    getUpcomingCalendarEvents(new Date(scheduleInitialDate)),
    getProjects(),
  ]);

  return (
    <>
      <Hero />

      <section id="projects" className="border-t border-[var(--utoss-border)]">
        <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              index="01"
              label="Projects"
            />
            <p className="mt-5 max-w-3xl text-base leading-7 text-[var(--utoss-muted)] md:text-lg md:leading-8">
              We build open source hardware and contribute to open source
              software. Check out our projects below.
            </p>
          </div>

          <div className="mt-14">
            <ProjectsShowcase projects={projects} />
          </div>
        </div>
      </section>

      <section id="schedule" className="border-t border-[var(--utoss-border)]">
        <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              index="02"
              label="Schedule"
            />
            <p className="mt-5 max-w-3xl text-base leading-7 text-[var(--utoss-muted)] md:text-lg md:leading-8">
              Pull up to any meetings of interest. We try to host both in-person
              and online, check out the calendar for specifics.
            </p>
          </div>

          <div className="mt-12">
            <ScheduleShowcase
              events={scheduleEvents}
              initialDate={scheduleInitialDate}
            />
          </div>
        </div>
      </section>

      <section id="join" className="border-t border-[var(--utoss-border)]">
        <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[28px] border border-[var(--utoss-border)] bg-[var(--utoss-surface)] text-[var(--utoss-text)]">
            <div
              aria-hidden="true"
              className="u-grid-lines pointer-events-none absolute inset-0 opacity-60"
            />
            <div className="relative p-8 md:p-14 lg:p-16">
              <div>
                <p className="u-label">Join us</p>
                <h2 className="mt-5 max-w-xl text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
                  No application. No interviews. Everyone is welcome.
                </h2>
                <p className="mt-5 max-w-lg text-sm leading-7 text-[var(--utoss-muted)] md:text-base">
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
                      width={24}
                      height={24}
                      className="h-6 w-6 brightness-0 invert"
                    />
                    Join now
                  </Link>
                  <Link
                    href="mailto:utoss.execs@gmail.com"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-[var(--utoss-border-strong)] px-7 text-sm font-medium text-[var(--utoss-text)] transition-colors hover:bg-[var(--utoss-surface-2)]"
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
