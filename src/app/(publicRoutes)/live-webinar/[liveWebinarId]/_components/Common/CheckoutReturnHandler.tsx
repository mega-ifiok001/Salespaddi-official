'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { verifyCheckoutSession } from '@/actions/checkout';

type Props = {
  webinarId: string;
};

/**
 * Handles the buyer coming back from Stripe Checkout. Reads the query string
 * straight from window.location on mount, because RenderWebinar strips the
 * query with router.push() in its own effect. This component must be
 * rendered BEFORE RenderWebinar so its effect runs first.
 */
const CheckoutReturnHandler = ({ webinarId }: Props) => {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');
    const cancelled = params.get('checkout') === 'cancelled';

    if (cancelled) {
      toast.info('Checkout cancelled. You have not been charged.');
      return;
    }
    if (!sessionId) return;

    let active = true;
    verifyCheckoutSession(sessionId, webinarId).then((result) => {
      if (!active) return;
      if (result.status === 'paid') {
        toast.success('Payment received. Thank you for your purchase!');
      } else if (result.status === 'unpaid') {
        toast.info('Your payment is still processing.');
      }
    });
    return () => {
      active = false;
    };
  }, [webinarId]);

  return null;
};

export default CheckoutReturnHandler;
