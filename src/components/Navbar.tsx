'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  FolderKanban,
  FileText,
  PlusCircle,
  Menu,
  X,
  LogOut,
  Building2,
  HardHat,
  Settings,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { logoutAction } from '@/app/actions/auth-actions';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (pathname.startsWith('/approve/')) {
    return null;
  }

  const handleSignOut = async () => {
    await logoutAction();
    await signOut();
    router.push('/login');
    router.refresh();
  };

  const navLinks = [
    { href: '/dashboard', label: t('dashboard'), icon: FolderKanban },
    { href: '/projects', label: t('projects'), icon: Building2 },
    { href: '/variations', label: t('variations'), icon: FileText },
    { href: '/analytics', label: 'Analytics', icon: FileText },
    { href: '/pricing', label: 'Pricing', icon: FileText },
    { href: '/settings', label: t('settings'), icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 border-b border-slate-200/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <Image
              src="/varytrail-logo.png"
              alt="VaryTrail logo"
              width={136}
              height={40}
              priority
              className="h-9 w-auto rounded-xl object-contain bg-navy-900 px-2.5 py-1 shadow-xs group-hover:opacity-95 transition-opacity"
            />
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Clean Right Actions */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              title="Toggle EN / AR (RTL)"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {lang === 'en' ? 'EN / العربية' : 'العربية / EN'}
            </button>
            <Link
              href="/projects/new"
              className="flex items-center gap-1.5 bg-navy-900 hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5 text-brand-400" />
              {t('new_project')}
            </Link>

            {user ? (
              <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
                  <HardHat className="w-4 h-4 text-brand-600" />
                </div>
                <span className="text-xs font-semibold text-slate-700 hidden lg:block truncate max-w-[140px]">
                  {user.full_name}
                </span>
                <button
                  onClick={handleSignOut}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 px-2 py-1.5"
              >
                Sign in
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="sm:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="sm:hidden border-t border-slate-200 py-3 space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
                  }`}
                >
                  <Icon className="w-4 h-4 text-slate-500" />
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <Link
                href="/projects/new"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full bg-navy-900 text-white text-xs font-semibold py-2.5 rounded-xl"
              >
                <PlusCircle className="w-4 h-4 text-brand-400" />
                New Project
              </Link>

              {user ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 text-xs">
                  <span className="font-semibold text-slate-800">{user.full_name}</span>
                  <button
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await handleSignOut();
                    }}
                    className="text-rose-600 font-semibold"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center text-xs font-semibold text-brand-600 py-2"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
