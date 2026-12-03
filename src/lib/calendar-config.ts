export const CALENDAR_ID =
  "d7c356ac3e44bb485c163bdb361c79cab3ef9e7fca94d57434e7d15817d7e96f@group.calendar.google.com";
export const CALENDAR_TIME_ZONE = "America/Toronto";
export const CALENDAR_MONTHS_AROUND_TODAY = 3;
export const CALENDAR_REVALIDATE_SECONDS = 300;

const getMonthKey = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CALENDAR_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return `${values.year}-${values.month}`;
};

const shiftMonth = (monthKey: string, amount: number) => {
  const date = new Date(`${monthKey}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return date.toISOString().slice(0, 7);
};

export const getCalendarMonthRange = (now = new Date()) => {
  const currentMonth = getMonthKey(now);

  return {
    minMonth: shiftMonth(currentMonth, -CALENDAR_MONTHS_AROUND_TODAY),
    maxMonth: shiftMonth(currentMonth, CALENDAR_MONTHS_AROUND_TODAY),
  };
};

export const getCalendarDateRange = (now = new Date()) => {
  const { minMonth, maxMonth } = getCalendarMonthRange(now);
  const start = new Date(`${minMonth}-01T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - 1);

  const end = new Date(`${shiftMonth(maxMonth, 1)}-01T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 1);

  return { minMonth, maxMonth, start, end };
};

export const CALENDAR_ICS_URL = `https://calendar.google.com/calendar/ical/${encodeURIComponent(
  CALENDAR_ID,
)}/public/basic.ics`;

export const CALENDAR_URL = `https://calendar.google.com/calendar/embed?src=${encodeURIComponent(
  CALENDAR_ID,
)}&ctz=America%2FToronto&mode=AGENDA&bgcolor=%23ffffff&showTitle=0&showNav=1&showDate=1&showPrint=0&showTabs=0&showCalendars=0&showTz=0`;
