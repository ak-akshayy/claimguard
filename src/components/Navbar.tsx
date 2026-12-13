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
  Sparkles,
  LogOut,
  Building2,
  HardHat,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { dataStore } from '@/lib/data-store';
import { logoutAction, demoLoginAction } from '@/app/actions/auth-actions';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut, quickDemoLogin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  // If on client approval page, hide the contractor navigation bar
  if (pathname.startsWith('/approve/')) {
    return null;
  }

  const handleSignOut = async () => {
    await logoutAction();
    await signOut();
    router.push('/login');
    router.refresh();
  };

  const handleLoadDemo = async () => {
    try {
      setDemoLoading(true);
      await dataStore.loadDemoProject();
      await demoLoginAction();
      quickDemoLogin();
      router.push('/projects/demo-proj-2bhk-delhi');
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setDemoLoading(false);
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: FolderKanban },
    { href: '/projects', label: 'Projects', icon: Building2 },
    { href: '/variations', label: 'All Variations', icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 shadow-xs backdrop-blur-md bg-white/95">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <Image
              src="/varytrail-logo.png"
              alt="VaryTrail logo"
              width={144}
              height={42}
              priority
              className="h-9 w-auto rounded-xl object-contain bg-navy-900 px-2.5 py-1 shadow-sm group-hover:opacity-95 transition-opacity"
            />
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm text-slate-900 tracking-tight">VaryTrail</span>
                <span className="text-[10px] font-bold uppercase bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded tracking-wider">
                  India
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium -mt-0.5">
                Every Change. Clearly Tracked.
              </p>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Action buttons & Contractor Profile */}
          <div className="hidden sm:flex items-center gap-2.5">
            <button
              onClick={handleLoadDemo}
              disabled={demoLoading}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-brand-500 hover:from-amber-600 hover:to-brand-600 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-sm hover:shadow transition-all"
              title="Instantly loads 2BHK Delhi Renovation sample BOQ & client request"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {demoLoading ? 'Loading Demo...' : 'Load Demo Project'}
            </button>

            <Link
              href="/projects/new"
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              New Project
            </Link>

            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-700">
                  <HardHat className="w-4 h-4 text-brand-600" />
                </div>
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-bold text-slate-800 leading-none truncate max-w-[120px]">
                    {user.business_name || user.full_name}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-none">{user.full_name}</p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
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
          <div className="flex items-center gap-2 sm:hidden">
            <button
              onClick={handleLoadDemo}
              disabled={demoLoading}
              className="flex items-center gap-1 bg-amber-500 text-white text-[11px] font-bold px-2 py-1.5 rounded-md"
            >
              <Sparkles className="w-3 h-3" />
              Demo
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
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
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold ${
                    isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600'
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
                className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white text-xs font-semibold py-2.5 rounded-lg"
              >
                <PlusCircle className="w-4 h-4" />
                Create New Project
              </Link>

              {user ? (
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">{user.business_name}</span>
                    <span className="text-slate-500 text-[11px]">{user.email}</span>
                  </div>
                  <button
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await handleSignOut();
                    }}
                    className="text-rose-600 font-bold px-2 py-1 hover:underline"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center text-xs font-semibold text-brand-600 py-2"
                >
                  Contractor Sign In
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
