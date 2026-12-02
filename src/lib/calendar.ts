import ICAL from "ical.js";

import {
  CALENDAR_ICS_URL,
  CALENDAR_REVALIDATE_SECONDS,
  getCalendarDateRange,
} from "@/lib/calendar-config";

export type CalendarEvent = {
  id: string;
  title: string;
  description: string;
  location: string;
  start: string;
  end: string;
  allDay: boolean;
  recurring: boolean;
  online: boolean;
};

const MAX_RECURRENCE_STEPS = 2000;
const MANUAL_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: "manual-winter-break-2026",
    title: "Winter break",
    description: "",
    location: "",
    start: "2026-12-05T00:00:00.000Z",
    end: "2027-01-07T00:00:00.000Z",
    allDay: true,
    recurring: false,
    online: false,
  },
];

const getManualCalendarEvents = (now: Date) => {
  const { start: rangeStart, end: rangeEnd } = getCalendarDateRange(now);

  return MANUAL_CALENDAR_EVENTS.filter(
    (event) =>
      new Date(event.end) >= rangeStart && new Date(event.start) < rangeEnd,
  );
};

const decodeEntities = (value: string) =>
  value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");

const cleanText = (value?: string) =>
  decodeEntities(
    (value ?? "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\\n/g, "\n")
      .replace(/\r\n/g, "\n"),
  ).trim();

const isOnline = (event: { location: string; description: string }) =>
  /meet\.google\.com|zoom\.us|discord|online/i.test(
    `${event.location} ${event.description}`,
  );

const toCalendarEvent = (
  event: ICAL.Event,
  start: Date,
  end: Date,
): CalendarEvent => ({
  id: `${event.uid}-${start.getTime()}`,
  title: cleanText(event.summary) || "Untitled event",
  description: cleanText(event.description),
  location: cleanText(event.location),
  start: start.toISOString(),
  end: end.toISOString(),
  allDay: event.startDate.isDate,
  recurring: event.isRecurring() || Boolean(event.recurrenceId),
  online: isOnline({
    location: cleanText(event.location),
    description: cleanText(event.description),
  }),
});

const getExdates = (component: ICAL.Component) => {
  const exdates = new Set<number>();

  for (const property of component.getAllProperties("exdate")) {
    for (const value of property.getValues() as ICAL.Time[]) {
      exdates.add(value.toJSDate().getTime());
    }
  }

  return exdates;
};

export function parseCalendarEvents(source: string, now = new Date()) {
  const component = new ICAL.Component(ICAL.parse(source));
  const vevents = component.getAllSubcomponents("vevent");
  const { start: windowStart, end: windowEnd } = getCalendarDateRange(now);

  const baseEvents: { event: ICAL.Event; exdates: Set<number> }[] = [];
  const overrides: ICAL.Event[] = [];

  for (const vevent of vevents) {
    const status = String(vevent.getFirstPropertyValue("status") ?? "").trim();
    if (status.toUpperCase() === "CANCELLED") continue;

    const event = new ICAL.Event(vevent);

    if (event.recurrenceId) {
      overrides.push(event);
    } else {
      baseEvents.push({ event, exdates: getExdates(vevent) });
    }
  }

  const overrideKeys = new Map<string, Set<number>>();
  for (const override of overrides) {
    if (!override.recurrenceId) continue;

    const keys = overrideKeys.get(override.uid) ?? new Set<number>();
    keys.add(override.recurrenceId.toJSDate().getTime());
    overrideKeys.set(override.uid, keys);
  }

  const results = new Map<string, CalendarEvent>();

  const addEvent = (event: ICAL.Event, start: Date, end: Date) => {
    if (end < windowStart || start > windowEnd) return;

    const item = toCalendarEvent(event, start, end);
    results.set(item.id, item);
  };

  for (const { event, exdates } of baseEvents) {
    const durationMs = Math.max(
      0,
      event.endDate.toJSDate().getTime() - event.startDate.toJSDate().getTime(),
    );

    if (!event.isRecurring()) {
      const start = event.startDate.toJSDate();
      addEvent(event, start, new Date(start.getTime() + durationMs));
      continue;
    }

    const skipped = overrideKeys.get(event.uid);
    const iterator = event.iterator();
    let next: ICAL.Time | null = null;

    for (let step = 0; step < MAX_RECURRENCE_STEPS; step += 1) {
      next = iterator.next();
      if (!next) break;

      const start = next.toJSDate();
      if (start > windowEnd) break;

      const startTime = start.getTime();
      if (exdates.has(startTime) || skipped?.has(startTime)) continue;

      addEvent(event, start, new Date(startTime + durationMs));

    }
  }

  for (const override of overrides) {
    const start = override.startDate.toJSDate();
    const end = override.endDate.toJSDate();
    addEvent(override, start, end);
  }

  return Array.from(results.values())
    .sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
    )
}

export async function getUpcomingCalendarEvents(
  now = new Date(),
): Promise<CalendarEvent[]> {
  try {
    const response = await fetch(CALENDAR_ICS_URL, {
      headers: {
        "User-Agent": "UTOSS website calendar sync",
      },
      next: { revalidate: CALENDAR_REVALIDATE_SECONDS },
    });

    if (!response.ok) {
      throw new Error(`Calendar request failed with ${response.status}`);
    }

    return [
      ...parseCalendarEvents(await response.text(), now),
      ...getManualCalendarEvents(now),
    ].sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
    );
  } catch (error) {
    console.error("Unable to load the UTOSS Google Calendar feed", error);
    return getManualCalendarEvents(now);
  }
}
