'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/Navbar';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const isFullBleed = pathname === '/' || pathname.startsWith('/approve/');

  if (isFullBleed) {
    return <main className="flex-1 w-full">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>
      <footer className="border-t border-slate-200/80 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-medium">
            ClaimGuard India © {new Date().getFullYear()} • Construction Variation Protection
          </p>
          <p className="text-[11px] text-slate-400">
            Powered by Next.js, Supabase RLS &amp; Gemini
          </p>
        </div>
      </footer>
    </>
  );
};
