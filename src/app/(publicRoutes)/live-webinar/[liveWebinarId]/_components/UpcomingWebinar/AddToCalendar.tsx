'use client';

import React from 'react';
import { CalendarPlus, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  CalendarEvent,
  buildGoogleCalendarUrl,
  buildIcs,
} from '@/lib/calendar';

type Props = {
  event: Omit<CalendarEvent, 'url'>;
};

const AddToCalendar = ({ event }: Props) => {
  // Built on click so it always uses the visitor's real origin.
  const fullEvent = (): CalendarEvent => ({
    ...event,
    url: `${window.location.origin}/live-webinar/${event.id}`,
  });

  const handleGoogle = () => {
    window.open(
      buildGoogleCalendarUrl(fullEvent()),
      '_blank',
      'noopener,noreferrer',
    );
  };

  const handleIcs = () => {
    const blob = new Blob([buildIcs(fullEvent())], {
      type: 'text/calendar;charset=utf-8',
    });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = 'webinar.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
  };

  return (
    <div className="w-full flex justify-center gap-2 flex-wrap">
      <Button variant="outline" size="sm" onClick={handleGoogle}>
        <CalendarPlus className="mr-2 h-4 w-4" />
        Google Calendar
      </Button>
      <Button variant="outline" size="sm" onClick={handleIcs}>
        <Download className="mr-2 h-4 w-4" />
        Apple / Outlook (.ics)
      </Button>
    </div>
  );
};

export default AddToCalendar;
