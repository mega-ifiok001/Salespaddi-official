export type CalendarEvent = {
  id: string;
  title: string;
  description?: string | null;
  startTime: Date | string;
  /** Length in minutes. Webinars store no end time, so we default to 60. */
  durationMinutes?: number;
  url: string;
};

const DEFAULT_DURATION_MINUTES = 60;

/** 20250131T093000Z */
const toCalendarDate = (date: Date) =>
  date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

const getRange = (event: CalendarEvent) => {
  const start = new Date(event.startTime);
  const minutes =
    event.durationMinutes && event.durationMinutes > 0
      ? event.durationMinutes
      : DEFAULT_DURATION_MINUTES;
  const end = new Date(start.getTime() + minutes * 60 * 1000);
  return { start, end };
};

// RFC 5545 text escaping.
const escapeIcs = (value: string) =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');

export const buildIcs = (event: CalendarEvent): string => {
  const { start, end } = getRange(event);
  const description = [event.description, `Join: ${event.url}`]
    .filter(Boolean)
    .join('\n\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SalesPaddi//Webinar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.id}@salespaddi`,
    `DTSTAMP:${toCalendarDate(new Date())}`,
    `DTSTART:${toCalendarDate(start)}`,
    `DTEND:${toCalendarDate(end)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `URL:${event.url}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Webinar starts in 15 minutes',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
};

export const buildGoogleCalendarUrl = (event: CalendarEvent): string => {
  const { start, end } = getRange(event);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${toCalendarDate(start)}/${toCalendarDate(end)}`,
    details: [event.description, `Join: ${event.url}`]
      .filter(Boolean)
      .join('\n\n'),
    location: event.url,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};
