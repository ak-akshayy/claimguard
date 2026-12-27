'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar, MobileBottomNav } from '@/components/Navbar';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const isFullBleed =
    pathname === '/' ||
    pathname.startsWith('/approve/') ||
    pathname === '/login' ||
    pathname === '/signup';

  if (isFullBleed) {
    return <main className="flex-1 w-full">{children}</main>;
  }

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#F8FAFC]">
      <Navbar />
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <main className="flex-1 w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-5 sm:py-7 pb-24 lg:pb-10">
          {children}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  );
};
