'use client';

import React, { useState } from 'react';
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
  Globe,
  Crown,
  ArrowRight,
  User,
  X,
  FolderPlus,
  FileCheck2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { logoutAction } from '@/app/actions/auth-actions';

function getInitials(name?: string | null): string {
  if (!name) return 'VT';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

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
    { href: '/pricing', label: 'Billing', icon: CreditCard },
    { href: '/settings', label: t('settings'), icon: Settings },
  ];

  const initials = getInitials(user?.full_name);

  return (
    <>
      {/* Desktop / Laptop Warm Minimalist Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between bg-white border-r border-[#EFEAE2] sticky top-0 h-screen px-4 py-5">
        <div className="space-y-6">
          {/* Brand Logo (preserved) */}
          <div className="flex items-center justify-between px-1">
            <Link href="/" className="flex items-center gap-2 group">
              <Image
                src="/varytrail-logo.png"
                alt="VaryTrail logo"
                width={136}
                height={38}
                priority
                className="h-9 w-auto rounded-xl object-contain bg-navy-900 px-2.5 py-1 shadow-2xs group-hover:opacity-95 transition-opacity"
              />
            </Link>
          </div>

          {/* Navigation */}
          <nav className="space-y-1.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all ${
                    isActive
                      ? 'bg-[#FFF3E8] text-[#EA580C] font-semibold shadow-2xs'
                      : 'text-slate-600 font-medium hover:text-slate-900 hover:bg-[#FAF7F2]'
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-[#EA580C]' : 'text-slate-400'}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Upgrade Card, Language & Profile */}
        <div className="space-y-3 pt-4 border-t border-[#EFEAE2]">
          <Link
            href="/pricing"
            className="block rounded-2xl bg-gradient-to-br from-[#FFF7F0] to-[#FFEDE0] border border-[#FFE0C7] p-3.5 hover:border-[#FFC89E] transition-colors group"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="w-6 h-6 rounded-lg bg-white flex items-center justify-center shadow-2xs">
                <Crown className="w-3.5 h-3.5 text-brand-500" />
              </span>
              <span className="text-xs font-bold text-slate-900">Upgrade to Pro</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] text-slate-600 leading-snug">
                Unlock unlimited claims &amp; insights.
              </p>
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0 text-brand-600 group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setLang(nextLang)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-[#EFEAE2] bg-[#FAF7F2]/60 text-xs font-semibold text-slate-600 hover:bg-[#FAF7F2] transition-colors"
          >
            <span className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              {t('language')}
            </span>
            <span className="text-[11px] font-bold text-slate-900">{langLabel}</span>
          </button>

          {user ? (
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2]">
              <Link href="/settings" className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {user.full_name}
                  </p>
                  <p className="text-[10.5px] text-slate-500 truncate">
                    {user.business_name || 'Contractor'}
                  </p>
                </div>
              </Link>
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
              className="block text-center text-xs font-semibold text-brand-600 hover:text-brand-700 py-2.5 rounded-xl border border-brand-200 bg-brand-50/50"
            >
              {t('sign_in')}
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile & Tablet Clean Warm Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#FAF7F2]/95 border-b border-[#EFEAE2] backdrop-blur-md">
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
              className="px-2.5 py-1.5 rounded-full border border-[#EFEAE2] text-[11px] font-bold text-slate-700 bg-white shadow-2xs"
            >
              {mobileLangLabel}
            </button>
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-1 bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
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
  const [quickOpen, setQuickOpen] = useState(false);

  if (pathname.startsWith('/approve/')) {
    return null;
  }

  const isHome = pathname === '/dashboard';
  const isProjects = pathname.startsWith('/projects');
  const isAnalytics = pathname.startsWith('/analytics');
  const isProfile = pathname.startsWith('/settings') || pathname.startsWith('/pricing');

  return (
    <>
      {/* Quick Action Sheet triggered by center '+' button */}
      {quickOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-end justify-center p-4"
          onClick={() => setQuickOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl border border-[#EFEAE2] p-5 shadow-2xl space-y-3 mb-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-900">Quick Actions</p>
              <button
                type="button"
                onClick={() => setQuickOpen(false)}
                className="p-1.5 rounded-full bg-[#FAF7F2] text-slate-500 hover:text-slate-900"
                aria-label="Close quick actions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              <Link
                href="/projects/new"
                onClick={() => setQuickOpen(false)}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FFF3E8] border border-[#FFD8B8] text-slate-900"
              >
                <span className="w-9 h-9 rounded-xl bg-brand-500 text-white flex items-center justify-center shrink-0">
                  <FolderPlus className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900">Create New Project</p>
                  <p className="text-[11px] text-slate-600">Add client site &amp; upload BOQ</p>
                </div>
              </Link>
              <Link
                href="/variations"
                onClick={() => setQuickOpen(false)}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#EFEAE2] text-slate-900"
              >
                <span className="w-9 h-9 rounded-xl bg-white border border-[#EFEAE2] text-brand-600 flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-900">All Variation Claims</p>
                  <p className="text-[11px] text-slate-600">Track approvals, notices &amp; billing</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Reference-style 5-slot Mobile Bottom Bar with center orange + FAB */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EFEAE2] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-5 items-center"
      >
        <Link
          href="/dashboard"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
            isHome ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LayoutDashboard className={`w-5 h-5 ${isHome ? 'text-brand-600' : 'text-slate-400'}`} />
          <span>Home</span>
        </Link>

        <Link
          href="/projects"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
            isProjects ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className={`w-5 h-5 ${isProjects ? 'text-brand-600' : 'text-slate-400'}`} />
          <span className="truncate max-w-[60px]">{t('projects')}</span>
        </Link>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            aria-label="Quick create"
            className="-mt-5 w-12 h-12 rounded-full bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-500/30 border-4 border-white flex items-center justify-center transition-transform active:scale-95"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>

        <Link
          href="/analytics"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
            isAnalytics ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className={`w-5 h-5 ${isAnalytics ? 'text-brand-600' : 'text-slate-400'}`} />
          <span>Analytics</span>
        </Link>

        <Link
          href="/settings"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
            isProfile ? 'text-brand-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <User className={`w-5 h-5 ${isProfile ? 'text-brand-600' : 'text-slate-400'}`} />
          <span>Profile</span>
        </Link>
      </nav>
    </>
  );
};
