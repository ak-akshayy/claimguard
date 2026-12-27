'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  FileText,
  BarChart3,
  CreditCard,
  Settings,
  Plus,
  LogOut,
  HardHat,
  Globe,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { logoutAction } from '@/app/actions/auth-actions';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { lang, setLang, t } = useLanguage();

  if (pathname.startsWith('/approve/')) {
    return null;
  }

  const handleSignOut = async () => {
    await logoutAction();
    await signOut();
    router.push('/login');
    router.refresh();
  };

  const nextLang = lang === 'en' ? 'hinglish' : lang === 'hinglish' ? 'ar' : 'en';
  const langLabel = lang === 'en' ? 'EN → Hinglish' : lang === 'hinglish' ? 'HI → العربية' : 'AR → EN';
  const mobileLangLabel = lang === 'en' ? 'EN' : lang === 'hinglish' ? 'HI' : 'AR';

  const navLinks = [
    { href: '/dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { href: '/projects', label: t('projects'), icon: Building2 },
    { href: '/variations', label: t('variations'), icon: FileText },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/pricing', label: 'Pricing', icon: CreditCard },
    { href: '/settings', label: t('settings'), icon: Settings },
  ];

  return (
    <>
      {/* Desktop / Laptop Full-Height Minimalist Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between bg-white border-r border-slate-200/80 sticky top-0 h-screen px-4 py-5">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center justify-between px-1">
            <Link href="/" className="flex items-center gap-2 group">
              <Image
                src="/varytrail-logo.png"
                alt="VaryTrail logo"
                width={132}
                height={38}
                priority
                className="h-9 w-auto rounded-xl object-contain bg-navy-900 px-2.5 py-1 shadow-2xs group-hover:opacity-95 transition-opacity"
              />
            </Link>
          </div>

          {/* Primary CTA */}
          <Link
            href="/projects/new"
            className="w-full flex items-center justify-center gap-2 bg-navy-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all"
          >
            <Plus className="w-4 h-4 text-brand-400" />
            {t('new_project')}
          </Link>

          {/* Navigation */}
          <nav className="space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                    isActive
                      ? 'bg-slate-900 text-white font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : 'text-slate-400'}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Language */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setLang(nextLang)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              {t('language')}
            </span>
            <span className="text-[11px] font-bold text-slate-900">
              {langLabel}
            </span>
          </button>

          {user ? (
            <div className="flex items-center justify-between gap-2 px-2 py-2 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <HardHat className="w-4 h-4 text-brand-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {user.full_name}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {user.business_name || 'Contractor'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors shrink-0"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="block text-center text-xs font-semibold text-brand-600 hover:text-brand-700 py-2 rounded-xl border border-brand-200 bg-brand-50/50"
            >
              {t('sign_in')}
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile & Tablet Minimal Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-white/95 border-b border-slate-200/80 backdrop-blur-md">
        <div className="px-4 h-14 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center">
            <Image
              src="/varytrail-logo.png"
              alt="VaryTrail logo"
              width={120}
              height={34}
              priority
              className="h-8 w-auto rounded-lg object-contain bg-navy-900 px-2 py-0.5"
            />
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(nextLang)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-bold text-slate-700 bg-slate-50"
            >
              {mobileLangLabel}
            </button>
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-1 bg-navy-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5 text-brand-400" />
              New
            </Link>
          </div>
        </div>
      </header>
    </>
  );
};

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { t } = useLanguage();

  if (pathname.startsWith('/approve/')) {
    return null;
  }

  const tabs = [
    { href: '/dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { href: '/projects', label: t('projects'), icon: Building2 },
    { href: '/variations', label: t('variations'), icon: FileText },
    { href: '/analytics', label: 'Stats', icon: BarChart3 },
    { href: '/settings', label: t('settings'), icon: Settings },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-5"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive =
          pathname === tab.href ||
          (tab.href !== '/' && pathname.startsWith(tab.href));
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
              isActive ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
            <span className="truncate max-w-[60px]">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
