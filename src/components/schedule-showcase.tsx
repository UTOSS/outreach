"use client";

import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  CALENDAR_TIME_ZONE,
  CALENDAR_URL,
  getCalendarMonthRange,
} from "@/lib/calendar-config";
import type { CalendarEvent } from "@/lib/calendar";

const getZone = (event: CalendarEvent) => event.allDay ? "UTC" : CALENDAR_TIME_ZONE;

const getDateKey = (date: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
};

const dateFromKey = (key: string) => new Date(`${key}T12:00:00Z`);

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const EVENT_COLORS = [
  "#60a5fa",
  "#4ade80",
  "#c084fc",
  "#fb923c",
  "#f472b6",
  "#2dd4bf",
  "#facc15",
  "#22d3ee",
] as const;

const getEventGroup = (title: string) => {
  const normalizedTitle = title.trim().toLowerCase();
  if (/^firefox team meeting\b/.test(normalizedTitle)) return "firefox";
  if (/^devboards sync\b/.test(normalizedTitle)) return "devboards";
  if (/^risc-v\b/.test(normalizedTitle)) return "risc-v";
  if (/^winter break\b/.test(normalizedTitle)) return "winter-break";
  if (/^utoss devboard lead interview\b/.test(normalizedTitle)) {
    return "devboard-interview";
  }
  return normalizedTitle;
};

const getEventColor = (title: string) => {
  const group = getEventGroup(title);
  let hash = 0;
  for (const character of group) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  return EVENT_COLORS[hash % EVENT_COLORS.length];
};

const getMonthKey = (date: Date) =>
  getDateKey(date, CALENDAR_TIME_ZONE).slice(0, 7);

const addMonths = (monthKey: string, amount: number) => {
  const date = dateFromKey(`${monthKey}-01`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return date.toISOString().slice(0, 7);
};

const getMonthCells = (monthKey: string) => {
  const [year, month] = monthKey.split("-").map(Number);
  const firstDay = dateFromKey(`${monthKey}-01`).getUTCDay();
  const leadingCells = (firstDay + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cellCount = Math.ceil((leadingCells + daysInMonth) / 7) * 7;

  return Array.from({ length: cellCount }, (_, index) => {
    const day = index - leadingCells + 1;
    if (day < 1 || day > daysInMonth) return null;
    return `${monthKey}-${String(day).padStart(2, "0")}`;
  });
};

const formatMonth = (monthKey: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(dateFromKey(`${monthKey}-01`));

const formatDayLabel = (day: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "UTC",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(dateFromKey(day));

const formatTime = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h12",
  }).format(date);

const getMinuteOfDay = (date: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return Number(values.hour) * 60 + Number(values.minute);
};

const getEventDateKeys = (event: CalendarEvent) => {
  const timeZone = getZone(event);
  return {
    start: getDateKey(new Date(event.start), timeZone),
    end: getDateKey(new Date(event.end), timeZone),
  };
};

const eventOccursOnDay = (event: CalendarEvent, day: string) => {
  const { start, end } = getEventDateKeys(event);
  if (event.allDay) return day >= start && day < end;
  if (day < start || day > end) return false;
  if (day === end && day !== start) {
    return getMinuteOfDay(new Date(event.end), CALENDAR_TIME_ZONE) > 0;
  }
  return true;
};

const isSpanningAllDayEvent = (event: CalendarEvent) => {
  if (!event.allDay) return false;
  const { start, end } = getEventDateKeys(event);
  return (
    (dateFromKey(end).getTime() - dateFromKey(start).getTime()) /
      (24 * 60 * 60 * 1000) >
    1
  );
};

const getWeekEventSegments = (
  events: CalendarEvent[],
  week: (string | null)[],
) => {
  const segments = events.flatMap((event) => {
    if (!isSpanningAllDayEvent(event)) return [];

    const columns = week.flatMap((day, columnIndex) =>
      day && eventOccursOnDay(event, day) ? [columnIndex] : [],
    );
    if (columns.length === 0) return [];

    return [{
      event,
      startColumn: columns[0],
      columnSpan: columns[columns.length - 1] - columns[0] + 1,
    }];
  });
  const occupiedLanes: { start: number; end: number }[][] = [];

  return segments.map((segment) => {
    const endColumn = segment.startColumn + segment.columnSpan;
    let laneIndex = occupiedLanes.findIndex((lane) =>
      lane.every(
        (range) =>
          range.end <= segment.startColumn || range.start >= endColumn,
      ),
    );

    if (laneIndex === -1) {
      laneIndex = occupiedLanes.length;
      occupiedLanes.push([]);
    }

    occupiedLanes[laneIndex].push({
      start: segment.startColumn,
      end: endColumn,
    });

    return { ...segment, laneIndex };
  });
};

const getEventsForDay = (events: CalendarEvent[], day: string) =>
  events
    .filter((event) => eventOccursOnDay(event, day))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());

const formatTimeRange = (event: CalendarEvent) => {
  if (event.allDay) return "All day";
  const timeZone = getZone(event);
  return `${formatTime(new Date(event.start), timeZone)}–${formatTime(
    new Date(event.end),
    timeZone,
  )}`;
};

const formatFullDate = (event: CalendarEvent) => {
  const timeZone = getZone(event);
  const formatDate = (date: Date) => new Intl.DateTimeFormat("en-CA", {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
  const start = new Date(event.start);

  if (!event.allDay) return formatDate(start);

  const end = new Date(event.end);
  end.setUTCDate(end.getUTCDate() - 1);
  if (getDateKey(start, timeZone) === getDateKey(end, timeZone)) {
    return formatDate(start);
  }

  return `${formatDate(start)} – ${formatDate(end)}`;
};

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

export function ScheduleShowcase({
  events,
  initialDate,
}: {
  events: CalendarEvent[];
  initialDate: string;
}) {
  const [selected, setSelected] = useState<CalendarEvent | null>(null);
  const [monthKey, setMonthKey] = useState(() =>
    getMonthKey(new Date(initialDate)),
  );
  const cells = getMonthCells(monthKey);
  const today = getDateKey(new Date(initialDate), CALENDAR_TIME_ZONE);
  const { minMonth, maxMonth } = getCalendarMonthRange(new Date(initialDate));
  const canGoPrevious = monthKey > minMonth;
  const canGoNext = monthKey < maxMonth;
  const weeks = Array.from({ length: cells.length / 7 }, (_, weekIndex) =>
    cells.slice(weekIndex * 7, weekIndex * 7 + 7),
  );

  return (
    <>
      <div className="flex flex-col gap-5 border-b border-[var(--utoss-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <div className="grid shrink-0 grid-cols-[2.5rem_9rem_2.5rem] items-center gap-2 sm:grid-cols-[2.5rem_16rem_2.5rem] sm:gap-3">
              <Button
                variant="outline"
                size="sm"
                aria-label="Previous month"
                onClick={() => setMonthKey((current) => addMonths(current, -1))}
                disabled={!canGoPrevious}
                className="w-10 px-0"
              >
                <span aria-hidden="true">←</span>
              </Button>
              <h3 className="w-full whitespace-nowrap text-center text-sm font-semibold sm:text-lg">
                {formatMonth(monthKey)}
              </h3>
              <Button
                variant="outline"
                size="sm"
                aria-label="Next month"
                onClick={() => setMonthKey((current) => addMonths(current, 1))}
                disabled={!canGoNext}
                className="w-10 px-0"
              >
                <span aria-hidden="true">→</span>
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMonthKey(getMonthKey(new Date()))}
            >
              Today
            </Button>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href={CALENDAR_URL} target="_blank" rel="noopener noreferrer">
            Open calendar <span aria-hidden="true">↗</span>
          </Link>
        </Button>
      </div>

      <div className="u-scrollbar mt-6 overflow-x-auto rounded-lg border border-[var(--utoss-border)]">
        <div className="min-w-[840px]">
          <div role="grid" aria-label={`${formatMonth(monthKey)} calendar`}>
            <div
              role="row"
              className="grid grid-cols-7 divide-x divide-[var(--utoss-border)] border-b border-[var(--utoss-border)] bg-[var(--utoss-surface-2)]"
            >
              {WEEKDAYS.map((weekday) => (
                <div
                  key={weekday}
                  role="columnheader"
                  className="px-3 py-3 text-xs font-medium uppercase text-[var(--utoss-muted)]"
                >
                  {weekday}
                </div>
              ))}
            </div>
            <div role="rowgroup">
              {weeks.map((week, weekIndex) => {
                const segments = getWeekEventSegments(events, week);
                const laneCount = segments.reduce(
                  (count, segment) => Math.max(count, segment.laneIndex + 1),
                  0,
                );

                return (
                  <div key={weekIndex} className="border-b border-[var(--utoss-border)] last:border-b-0">
                    <div role="row" className="grid grid-cols-7 divide-x divide-[var(--utoss-border)]">
                      {week.map((day, dayIndex) => (
                        <div
                          key={day ?? `empty-${weekIndex}-${dayIndex}`}
                          role="gridcell"
                          aria-label={day ? formatDayLabel(day) : undefined}
                          className="min-h-10 bg-[var(--utoss-bg)] px-2 py-1.5 md:px-3"
                        >
                          {day ? (
                            <time
                              dateTime={day}
                              className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-sm font-medium ${day === today ? "bg-[var(--utoss-text)] text-[var(--utoss-bg)]" : "text-[var(--utoss-muted)]"}`}
                            >
                              {Number(day.slice(-2))}
                            </time>
                          ) : null}
                        </div>
                      ))}
                    </div>

                    {segments.length > 0 ? (
                      <div
                        role="row"
                        className="grid grid-cols-7 gap-y-1"
                        style={{ gridTemplateRows: `repeat(${laneCount}, 1.5rem)` }}
                      >
                        {week.map((_, columnIndex) => (
                          <div
                            key={`divider-${weekIndex}-${columnIndex}`}
                            aria-hidden="true"
                            className={columnIndex < 6 ? "h-full border-r border-[var(--utoss-border)]" : "h-full"}
                            style={{
                              gridColumn: columnIndex + 1,
                              gridRow: `1 / span ${laneCount}`,
                            }}
                          />
                        ))}
                        {segments.map(({ event, startColumn, columnSpan, laneIndex }) => {
                          const color = getEventColor(event.title);
                          const tint = `color-mix(in srgb, ${color} 16%, var(--utoss-surface-2))`;
                          const stripe = `color-mix(in srgb, ${color} 28%, transparent)`;

                          return (
                            <div
                              key={`${event.id}-${weekIndex}`}
                              role="gridcell"
                              aria-label={`${event.title}, ${formatFullDate(event)}`}
                              aria-colindex={startColumn + 1}
                              aria-colspan={columnSpan}
                              className="min-w-0 px-1"
                              style={{
                                gridColumn: `${startColumn + 1} / span ${columnSpan}`,
                                gridRow: laneIndex + 1,
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => setSelected(event)}
                                aria-label={`${event.title}, ${formatFullDate(event)}`}
                                className="h-6 w-full truncate rounded-sm border-l-2 px-2 text-left text-[11px] font-medium leading-6 text-[var(--utoss-text)] transition-[filter] hover:brightness-125"
                                style={{
                                  borderLeftColor: color,
                                  backgroundColor: tint,
                                  backgroundImage: `repeating-linear-gradient(135deg, ${stripe} 0px, ${stripe} 1px, transparent 1px, transparent 6px)`,
                                }}
                              >
                                {event.title}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : null}

                    <div role="row" className="grid grid-cols-7 divide-x divide-[var(--utoss-border)]">
                      {week.map((day, dayIndex) => {
                        const dayEvents = day
                          ? getEventsForDay(events, day).filter(
                              (event) => !isSpanningAllDayEvent(event),
                            )
                          : [];

                        return (
                          <div
                            key={day ?? `events-${weekIndex}-${dayIndex}`}
                            role="gridcell"
                            className="min-h-20 bg-[var(--utoss-bg)] p-1.5 md:p-2"
                          >
                            {dayEvents.map((event) => {
                              const color = getEventColor(event.title);
                              const tint = `color-mix(in srgb, ${color} 16%, var(--utoss-surface-2))`;

                              return (
                                <button
                                  key={event.id}
                                  type="button"
                                  onClick={() => setSelected(event)}
                                  aria-label={`${event.title}, ${formatTimeRange(event)}`}
                                  className="mb-1 w-full rounded-sm border-l-2 px-1.5 py-1 text-left transition-[filter] hover:brightness-125 sm:px-2"
                                  style={{
                                    borderLeftColor: color,
                                    backgroundColor: tint,
                                  }}
                                >
                                  <span className="block text-[10px] leading-4 text-[var(--utoss-muted)]">
                                    {formatTimeRange(event)}
                                  </span>
                                  <span className="line-clamp-2 block break-words text-[11px] font-medium leading-4 text-[var(--utoss-text)]">
                                    {event.title}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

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
