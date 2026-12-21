'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'ar';

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    dashboard: 'Dashboard',
    projects: 'Projects',
    variations: 'Variations',
    new_project: 'New Project',
    notices_due_soon: 'Notices due soon',
    pending_approvals: 'Pending Approvals',
    approved_claims: 'Approved Claims',
    unbilled_at_risk: 'Unbilled / At Risk',
    reload_demo: 'Reload demo data',
    logout: 'Logout',
    sign_in: 'Sign in',
    settings: 'Settings',
    language: 'Language',
    written_instruction: 'Written Instruction',
    contract_type: 'Contract Type',
    lump_sum: 'Lump Sum',
    remeasurable: 'Remeasurable (BOQ rates)',
    ai_disclaimer: 'AI suggestion, human decision',
    needs_action: 'Needs Action',
    recent_variations: 'Recent Variations',
    welcome: 'Welcome',
  },
  ar: {
    dashboard: 'لوحة التحكم',
    projects: 'المشاريع',
    variations: 'الأوامر التغييرية',
    new_project: 'مشروع جديد',
    notices_due_soon: 'إشعارات مستحقة قريباً',
    pending_approvals: 'موافقات معلقة',
    approved_claims: 'مطالبات معتمدة',
    unbilled_at_risk: 'غير مفوترة / معرضة للخطر',
    reload_demo: 'إعادة تحميل البيانات التجريبية',
    logout: 'تسجيل الخروج',
    sign_in: 'تسجيل الدخول',
    settings: 'الإعدادات',
    language: 'اللغة',
    written_instruction: 'تعليمات خطية',
    contract_type: 'نوع العقد',
    lump_sum: 'مبلغ مقطوع',
    remeasurable: 'قابل لإعادة القياس (أسعار جدول الكميات)',
    ai_disclaimer: 'اقتراح الذكاء الاصطناعي، القرار للبشر',
    needs_action: 'يتطلب إجراء',
    recent_variations: 'التغييرات الأخيرة',
    welcome: 'مرحباً',
  },
};

interface LanguageContextType {
  lang: AppLanguage;
  dir: 'ltr' | 'rtl';
  setLang: (lang: AppLanguage) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  dir: 'ltr',
  setLang: () => {},
  t: (key) => TRANSLATIONS.en[key] || key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>('en');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('varytrail_lang');
      if (saved === 'ar' || saved === 'en') {
        setLangState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
    try {
      window.localStorage.setItem('varytrail_lang', next);
    } catch {
      // ignore storage errors
    }
  };

  const t = (key: string) => TRANSLATIONS[lang][key] || TRANSLATIONS.en[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, dir: lang === 'ar' ? 'rtl' : 'ltr', setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
