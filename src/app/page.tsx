'use client';

import { onAuthenticateUser } from '@/actions/auth';
import Background from '@/components/ReusableComponents/Background';
import Features from '@/components/ReusableComponents/LandingPageComponents/Features';
import LandingHome from '@/components/ReusableComponents/LandingPageComponents/LandingHome';
import Navbar from '@/components/ReusableComponents/LandingPageComponents/Navbar';
import Workflow from '@/components/ReusableComponents/LandingPageComponents/Workflow';
import Footer from '@/components/ReusableComponents/LandingPageComponents/Footer';
import Stats from '@/components/ReusableComponents/LandingPageComponents/Stats';
import UseCases from '@/components/ReusableComponents/LandingPageComponents/UseCases';
import Testimonials from '@/components/ReusableComponents/LandingPageComponents/Testimonials';
import FaqSection from '@/components/ReusableComponents/LandingPageComponents/FaqSection';
import { useEffect, useState } from 'react';
import { User } from '@prisma/client';

export default function Home() {
  const [userExist, setUserExist] = useState<User | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const userExists = await onAuthenticateUser();
      setUserExist(userExists.user ?? null);
    };
    fetchData();
  }, []);

  return (
    <div className="dark flex w-full min-h-screen flex-col bg-[#14211B] text-white font[family-name:var(--font-geist-sans)]">
      <Background />
      <Navbar user={userExist} />
      <main className="flex-1">
        <section
          id="home"
          className="flex items-center justify-center min-h-screen "
        >
          <LandingHome user={userExist} />
        </section>
        <section
          id="features"
        >
          <Features />
        </section>
         <section
          id="workflow"
        >
          <Workflow />
        </section>
        <UseCases />
        <Stats />
        <Testimonials />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}

//size mantain
//clerk production modern
