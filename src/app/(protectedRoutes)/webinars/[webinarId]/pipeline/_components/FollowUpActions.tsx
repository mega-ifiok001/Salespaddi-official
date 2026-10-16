'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FollowUpKind, sendWebinarFollowUp } from '@/actions/followUp';

type Props = {
  webinarId: string;
  emailConfigured: boolean;
};

const ACTIONS: { kind: FollowUpKind; label: string; hint: string }[] = [
  {
    kind: 'REMINDER',
    label: 'Send reminders',
    hint: 'Email everyone who registered',
  },
  {
    kind: 'MISSED',
    label: 'Email no-shows',
    hint: 'Registered but never joined',
  },
  {
    kind: 'OFFER',
    label: 'Resend offer',
    hint: 'Attended but did not convert',
  },
  {
    kind: 'THANK_YOU',
    label: 'Thank buyers',
    hint: 'Email converted attendees',
  },
];

const FollowUpActions = ({ webinarId, emailConfigured }: Props) => {
  const [pending, setPending] = useState<FollowUpKind | null>(null);

  const handleSend = async (kind: FollowUpKind) => {
    setPending(kind);
    try {
      const result = await sendWebinarFollowUp(webinarId, kind);
      if (result.success) {
        toast.success(result.message);
      } else if (result.skipped) {
        toast.info(result.message);
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Something went wrong while sending follow-ups');
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="w-full rounded-xl border border-border p-3 lg:p-4">
      <div className="flex items-center gap-2 mb-3">
        <Mail className="w-4 h-4" />
        <h2 className="font-medium text-sm">Automated follow-ups</h2>
      </div>

      {!emailConfigured && (
        <p className="mb-3 text-xs text-muted-foreground">
          Email sending is off. Add <code>RESEND_API_KEY</code> to your
          environment to enable these buttons.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {ACTIONS.map((action) => (
          <Button
            key={action.kind}
            variant="outline"
            size="sm"
            title={action.hint}
            disabled={!emailConfigured || pending !== null}
            onClick={() => handleSend(action.kind)}
          >
            {pending === action.kind && (
              <Loader2 className="mr-2 h-3 w-3 animate-spin" />
            )}
            {action.label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default FollowUpActions;
