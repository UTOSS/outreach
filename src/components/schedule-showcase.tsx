"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  CALENDAR_TIME_ZONE,
  CALENDAR_URL,
  SCHEDULE_WINDOW_DAYS,
} from "@/lib/calendar-config";
import type { CalendarEvent } from "@/lib/calendar";

const PREVIEW_COUNT = 8;

const getZone = (event: CalendarEvent) =>
  event.allDay ? "UTC" : CALENDAR_TIME_ZONE;

const formatMonthDay = (event: CalendarEvent) => {
  const date = new Date(event.start);
  const month = new Intl.DateTimeFormat("en-CA", {
    timeZone: getZone(event),
    month: "short",
  })
    .format(date)
    .toUpperCase();
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: getZone(event),
    day: "numeric",
  }).format(date);

  return { month, day };
};

const formatMonthGroup = (event: CalendarEvent) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: getZone(event),
    month: "long",
    year: "numeric",
  }).format(new Date(event.start));

const formatWeekday = (event: CalendarEvent) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: getZone(event),
    weekday: "short",
  }).format(new Date(event.start));

const formatTime = (event: CalendarEvent, date: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: getZone(event),
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

const formatDateKey = (event: CalendarEvent, date: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: getZone(event),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

const formatTimeRange = (event: CalendarEvent) => {
  if (event.allDay) return "All day";

  const start = new Date(event.start);
  const end = new Date(event.end);
  const sameDay = formatDateKey(event, start) === formatDateKey(event, end);
  const range = `${formatTime(event, start)} – ${formatTime(event, end)}`;

  if (sameDay) return range;

  return `${formatTime(event, start)} – ${new Intl.DateTimeFormat("en-CA", {
    timeZone: getZone(event),
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(end)}`;
};

const formatFullDate = (event: CalendarEvent) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: getZone(event),
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(event.start));

const toGoogleDate = (event: CalendarEvent, date: Date) => {
  if (event.allDay) {
    return date.toISOString().slice(0, 10).replace(/-/g, "");
  }

  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
};

const getGoogleCalendarUrl = (event: CalendarEvent) => {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${toGoogleDate(event, new Date(event.start))}/${toGoogleDate(
      event,
      new Date(event.end),
    )}`,
    details: event.description,
    location: event.location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

const renderDescription = (description: string) =>
  description.split(/(https?:\/\/[^\s]+)/g).map((part, index) => {
    if (!/^https?:\/\//.test(part)) return part;

    return (
      <Link
        key={`${part}-${index}`}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all underline underline-offset-4 hover:opacity-70"
      >
        {part}
      </Link>
    );
  });

export function ScheduleShowcase({ events }: { events: CalendarEvent[] }) {
  const [selected, setSelected] = useState<CalendarEvent | null>(null);
  const [showAll, setShowAll] = useState(false);

  const groups = useMemo(() => {
    const ordered = [...events].sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
    );
    const visible = showAll ? ordered : ordered.slice(0, PREVIEW_COUNT);
    const grouped = new Map<string, CalendarEvent[]>();

    for (const event of visible) {
      const label = formatMonthGroup(event);
      const current = grouped.get(label) ?? [];
      current.push(event);
      grouped.set(label, current);
    }

    return Array.from(grouped.entries());
  }, [events, showAll]);

  if (events.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--utoss-border)] bg-[var(--utoss-surface)] p-8 text-center">
        <p className="text-sm text-[var(--utoss-muted)]">
          No upcoming events in the next {SCHEDULE_WINDOW_DAYS} days.
        </p>
        <Button variant="outline" className="mt-5" asChild>
          <Link href={CALENDAR_URL} target="_blank" rel="noopener noreferrer">
            Check the Google Calendar
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-4 border-b border-[var(--utoss-border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="u-label">
          Next {SCHEDULE_WINDOW_DAYS} days · All times Eastern
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-[var(--utoss-muted)]">
            Synced from Google Calendar
          </span>
          <Button variant="outline" size="sm" asChild>
            <Link href={CALENDAR_URL} target="_blank" rel="noopener noreferrer">
              Open calendar <span aria-hidden="true">↗</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="space-y-12 pt-10">
        {groups.map(([month, monthEvents]) => (
          <div key={month}>
            <div className="flex items-baseline justify-between gap-4 border-b border-[var(--utoss-border)] pb-3">
              <h3 className="text-xl font-semibold tracking-[-0.02em]">
                {month}
              </h3>
              <span className="text-xs uppercase tracking-[0.16em] text-[var(--utoss-muted)]">
                {monthEvents.length} events
              </span>
            </div>

            <div className="divide-y divide-[var(--utoss-border)] border-b border-[var(--utoss-border)]">
              {monthEvents.map((event) => {
                const { month: shortMonth, day } = formatMonthDay(event);

                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => setSelected(event)}
                    className="group grid w-full grid-cols-[64px_minmax(0,1fr)] gap-4 py-6 text-left transition-colors hover:bg-[var(--utoss-surface-2)] sm:grid-cols-[72px_minmax(0,1fr)_28px] sm:items-start sm:gap-5 sm:px-4"
                  >
                    <div className="flex w-16 flex-col items-center justify-center rounded-xl border border-[var(--utoss-border)] bg-[var(--utoss-surface-2)] py-3">
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--utoss-muted)]">
                        {shortMonth}
                      </span>
                      <span className="mt-1 text-2xl font-semibold leading-none">
                        {day}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-base font-semibold leading-6">
                        {event.title}
                      </h4>
                      <p className="mt-2 text-xs text-[var(--utoss-muted)]">
                        {formatWeekday(event)} · {formatTimeRange(event)}
                        {event.location ? ` · ${event.location}` : ""}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {event.recurring ? (
                          <Badge>Recurring</Badge>
                        ) : null}
                        {event.online ? <Badge>Online</Badge> : null}
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className="hidden text-sm text-[var(--utoss-muted)] transition-transform duration-300 group-hover:translate-x-1 sm:block sm:pt-1"
                    >
                      →
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {events.length > PREVIEW_COUNT ? (
        <div className="flex justify-center pt-8">
          <Button variant="outline" onClick={() => setShowAll((value) => !value)}>
            {showAll ? "Show fewer events" : `Show all ${events.length} events`}
          </Button>
        </div>
      ) : null}

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? selected.title : "Event details"}
        className="max-w-xl"
      >
        {selected ? (
          <div>
            <p className="u-label">Schedule</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em]">
              {selected.title}
            </h2>

            <div className="mt-5 space-y-1 text-sm text-[var(--utoss-muted)]">
              <p>{formatFullDate(selected)}</p>
              <p>{formatTimeRange(selected)}</p>
              {selected.location ? <p>{selected.location}</p> : null}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {selected.recurring ? <Badge>Recurring</Badge> : null}
              {selected.online ? <Badge>Online</Badge> : null}
            </div>

            {selected.description ? (
              <p className="mt-6 whitespace-pre-line text-sm leading-7 text-[var(--utoss-text)]">
                {renderDescription(selected.description)}
              </p>
            ) : null}

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link
                  href={getGoogleCalendarUrl(selected)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Add to Google Calendar
                </Link>
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
