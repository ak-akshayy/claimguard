'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Menu, X, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { demoLoginAction } from '@/app/actions/auth-actions';

export const LandingNavbar: React.FC = () => {
  const router = useRouter();
  const { user, quickDemoLogin } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleTryDemo = async () => {
    try {
      setDemoLoading(true);
      const res = await demoLoginAction();
      if (res.success) {
        quickDemoLogin();
        router.push('/dashboard');
        router.refresh();
      } else {
        router.push('/login');
      }
    } catch {
      router.push('/login');
    } finally {
      setDemoLoading(false);
      setMobileOpen(false);
    }
  };

  const navItems = [
    { href: '#how', label: 'How It Works' },
    { href: '#product', label: 'Product' },
    { href: '#why-varytrail', label: 'Why VaryTrail' },
    { href: '#pricing', label: 'Pricing' },
    { href: '#faq', label: 'FAQ' },
  ];

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div
        className={`pointer-events-auto max-w-6xl mx-auto rounded-2xl border transition-all duration-300 ${
          scrolled || mobileOpen
            ? 'bg-[#171717]/95 border-white/15 shadow-2xl shadow-black/25 backdrop-blur-md'
            : 'bg-[#171717]/75 border-white/15 shadow-xl shadow-black/15 backdrop-blur-md'
        }`}
      >
        <div className="px-4 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Left: VaryTrail Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47A16] rounded-lg shrink-0"
          >
            <Image
              src="/varytrail-logo.png"
              alt="VaryTrail logo"
              width={142}
              height={40}
              priority
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </Link>

          {/* Center/Right: Desktop Navigation */}
          <nav aria-label="Landing page navigation" className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3.5 py-2 rounded-xl text-[13px] font-medium text-white/80 hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47A16] transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Primary CTA */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 bg-[#F47A16] hover:bg-[#ea580c] text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47A16] transition-colors"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleTryDemo}
                disabled={demoLoading}
                className="inline-flex items-center gap-1.5 bg-[#F47A16] hover:bg-[#ea580c] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47A16] transition-colors whitespace-nowrap"
              >
                {demoLoading ? 'Opening...' : 'Try Demo Account'}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-white/85 hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47A16]"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center min-h-[44px] px-3 rounded-xl text-sm font-medium text-white/85 hover:text-white hover:bg-white/10"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 pb-1 flex flex-col gap-2">
              {user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#F47A16] hover:bg-[#ea580c] text-white text-sm font-semibold rounded-full"
                >
                  Go to Dashboard
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleTryDemo}
                    disabled={demoLoading}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#F47A16] hover:bg-[#ea580c] text-white text-sm font-semibold rounded-full"
                  >
                    {demoLoading ? 'Opening...' : 'Try Demo Account'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white text-sm font-semibold rounded-full border border-white/15"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
