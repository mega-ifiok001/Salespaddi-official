'use client';

import React, { useEffect, useState } from 'react';
import { User } from '@prisma/client';
import { onAuthenticateUser } from '@/actions/auth';
import Background from '@/components/ReusableComponents/Background';
import Navbar from './Navbar';
import Footer from './Footer';

type Props = {
  children: React.ReactNode;
};

/**
 * Shared dark, branded frame for public marketing pages (/pricing, /demo).
 * Always dark so it looks right regardless of the visitor's system theme.
 */
const MarketingShell = ({ children }: Props) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    onAuthenticateUser()
      .then((result) => setUser(result.user ?? null))
      .catch(() => setUser(null));
  }, []);

  return (
    <div className="dark flex w-full min-h-screen flex-col bg-[#14211B] text-white">
      <Background />
      <Navbar user={user} />
      <main className="flex-1 pt-24">{children}</main>
      <Footer />
    </div>
  );
};

export default MarketingShell;
