'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  LucideAlertCircle,
  LucideArrowRight,
  LucideCheckCircle2,
  LucideFlaskConical,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  connectDemoStripe,
  getStripeConnectUrl,
  stripeDisconnect,
} from '@/actions/stripe';
import { StripeMode } from '@/lib/stripe/mode';
import { useRouter, useSearchParams } from 'next/navigation';

type Props = {
  mode: StripeMode;
  connectConfigured: boolean;
};

const OUTCOMES: Record<string, { ok: boolean; text: string }> = {
  connected: { ok: true, text: 'Stripe account connected. You can now accept real payments.' },
  denied: { ok: false, text: 'Stripe connection was cancelled.' },
  invalid_state: { ok: false, text: 'Connection expired or was invalid. Please try again.' },
  in_use: { ok: false, text: 'That Stripe account is already linked to another host.' },
  error: { ok: false, text: 'Could not connect Stripe. Please try again.' },
};

export const StripeConnectCard = ({ mode, connectConfigured }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState<'connect' | 'demo' | 'disconnect' | null>(null);

  // Report the result of the OAuth round trip once, then clean the URL.
  useEffect(() => {
    const outcome = searchParams.get('stripe');
    if (!outcome) return;
    const info = OUTCOMES[outcome];
    if (info) (info.ok ? toast.success : toast.error)(info.text);
    router.replace('/settings');
  }, [searchParams, router]);

  const handleConnect = async () => {
    setBusy('connect');
    try {
      const result = await getStripeConnectUrl();
      if (result.success && result.url) {
        window.location.href = result.url;
        return;
      }
      toast.error(result.message || 'Could not start Stripe connection');
    } catch {
      toast.error('Could not start Stripe connection');
    } finally {
      setBusy(null);
    }
  };

  const handleDemo = async () => {
    setBusy('demo');
    try {
      const result = await connectDemoStripe();
      if (result.success) {
        toast.success('Demo account created. No real payments will be taken.');
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Failed to create demo account');
    } finally {
      setBusy(null);
    }
  };

  const handleDisconnect = async () => {
    setBusy('disconnect');
    try {
      const result = await stripeDisconnect();
      if (result.success) {
        toast.success('Stripe account disconnected');
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error('Failed to disconnect Stripe account');
    } finally {
      setBusy(null);
    }
  };

  const status =
    mode === 'live'
      ? { icon: LucideCheckCircle2, cls: 'bg-green-50 text-green-700', text: 'Live: real payments enabled' }
      : mode === 'demo'
      ? { icon: LucideFlaskConical, cls: 'bg-amber-50 text-amber-800', text: 'Demo account: payments are simulated' }
      : { icon: LucideAlertCircle, cls: 'bg-red-50 text-red-700', text: 'Account is not connected' };
  const StatusIcon = status.icon;

  return (
    <div className="p-4 border rounded-lg bg-background shadow-sm flex flex-col justify-between">
      <div>
        <h2 className="text-lg font-semibold">Your Stripe Connect</h2>
        <div className={`p-3 rounded-md flex items-center gap-3 text-sm font-medium ${status.cls}`}>
          <StatusIcon className="h-5 w-5" />
          <span>{status.text}</span>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {mode === 'live'
            ? 'Buyers pay you directly through Stripe Checkout. Funds go to your Stripe account.'
            : mode === 'demo'
            ? 'Demo mode lets you try the full flow with no money moving. Connect a real Stripe account to get paid.'
            : 'A Stripe account is required to create webinars and products.'}
        </p>
        {mode !== 'live' && !connectConfigured && (
          <p className="text-xs text-amber-700 mt-2">
            Real Stripe Connect is not configured on this server yet.
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-col sm:flex-row sm:justify-end gap-2">
        {mode !== 'live' && (
          <Button
            className="w-full sm:w-auto text-white cursor-pointer bg-gradient-to-br from-blue-600 to-[#2c8c88] border border-border font-semibold"
            onClick={handleConnect}
            disabled={busy !== null || !connectConfigured}
          >
            {busy === 'connect' ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            Connect real Stripe
            <LucideArrowRight className="w-4 h-4 ml-2" />
          </Button>
        )}
        {mode === 'none' && (
          <Button
            variant="outline"
            className="w-full sm:w-auto cursor-pointer"
            onClick={handleDemo}
            disabled={busy !== null}
          >
            {busy === 'demo' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Use demo account
          </Button>
        )}
        {mode !== 'none' && (
          <Button
            variant="destructive"
            className="w-full sm:w-auto cursor-pointer"
            onClick={handleDisconnect}
            disabled={busy !== null}
          >
            {busy === 'disconnect' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Disconnect
          </Button>
        )}
      </div>
    </div>
  );
};
