'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ClientProduct } from '@/lib/type';
import { buyProduct } from '@/actions/product';
import { createCheckoutSession } from '@/actions/checkout';
import { registerAttendee } from '@/actions/attendence';
import { useAttendeeStore } from '@/store/useAttendeeStore';

type Options = {
  product?: ClientProduct | null;
  userId?: string;
  webinarId: string;
  onDone?: () => void;
};

/**
 * Purchase flow shared by every place a Buy button appears.
 * Real Stripe accounts go to hosted Checkout; demo accounts fall back to a
 * clearly labelled simulated purchase.
 */
export const usePurchase = ({ product, userId, webinarId, onDone }: Options) => {
  const { attendee, setAttendee } = useAttendeeStore();
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const knownId = userId || attendee?.id || '';

  // Returns the attendee id to buy as, registering them first if needed.
  const resolveAttendeeId = async (): Promise<string | null> => {
    if (knownId) return knownId;
    if (!name.trim() || !email.trim()) {
      toast.error('Please enter your name and email.');
      return null;
    }
    const res = await registerAttendee({ name, email, webinarId });
    if (!res.success || !res.data?.user) {
      toast.error(res.message || 'Could not register you for this webinar.');
      return null;
    }
    setAttendee({
      id: res.data.user.id,
      name: res.data.user.name,
      email: res.data.user.email,
      callStatus: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return res.data.user.id;
  };

  const startPurchase = async () => {
    if (!product) {
      toast.error('Product details not available.');
      return;
    }
    setLoading(true);
    try {
      const attendeeId = await resolveAttendeeId();
      if (!attendeeId) return;

      const checkout = await createCheckoutSession(webinarId, attendeeId);
      if (checkout.success && checkout.url) {
        window.location.href = checkout.url;
        return;
      }
      if (checkout.demo) {
        setShowDemo(true);
        return;
      }
      toast.error(checkout.message || 'Could not start checkout.');
    } catch (error: unknown) {
      console.error('Error starting purchase:', error);
      toast.error('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const confirmDemo = async () => {
    if (!product?.id) return;
    setLoading(true);
    try {
      const attendeeId = await resolveAttendeeId();
      if (!attendeeId) return;
      const result = await buyProduct(product.id, attendeeId, webinarId);
      if (result.success) {
        toast.success(result.message || 'Demo purchase recorded.');
        setShowDemo(false);
        onDone?.();
      } else {
        toast.error(result.message || 'Purchase failed.');
      }
    } catch (error: unknown) {
      console.error('Error during demo purchase:', error);
      toast.error('An unexpected error occurred during purchase.');
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    showDemo,
    setShowDemo,
    name,
    setName,
    email,
    setEmail,
    needsDetails: !knownId,
    startPurchase,
    confirmDemo,
  };
};
