export const CALENDAR_ID = "utoss.execs@gmail.com";
export const CALENDAR_TIME_ZONE = "America/Toronto";
export const CALENDAR_RANGE_START = "2025-09-01T00:00:00.000Z";
export const CALENDAR_RANGE_END = "2027-04-01T00:00:00.000Z";
export const CALENDAR_MIN_MONTH = "2025-09";
export const CALENDAR_MAX_MONTH = "2027-03";
export const CALENDAR_REVALIDATE_SECONDS = 300;

export const CALENDAR_ICS_URL = `https://calendar.google.com/calendar/ical/${encodeURIComponent(
  CALENDAR_ID,
)}/public/basic.ics`;

export const CALENDAR_URL = `https://calendar.google.com/calendar/embed?src=${encodeURIComponent(
  CALENDAR_ID,
)}&ctz=America%2FToronto&mode=AGENDA&bgcolor=%23ffffff&showTitle=0&showNav=1&showDate=1&showPrint=0&showTabs=0&showCalendars=0&showTz=0`;
