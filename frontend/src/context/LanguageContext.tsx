import React, { createContext, useContext, useEffect, useState } from 'react';

export type SiteLanguage = 'both' | 'en' | 'ml';

const LANG_KEY = 'dhohss_site_lang';

interface LanguageContextValue {
  siteLang: SiteLanguage;
  setSiteLang: (lang: SiteLanguage) => void;
  pick: (en: string, ml: string, bothSeparator?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [siteLang, setSiteLangState] = useState<SiteLanguage>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'ml' || saved === 'both') {
      return saved;
    }
    return 'both';
  });

  const setSiteLang = (lang: SiteLanguage) => {
    setSiteLangState(lang);
    localStorage.setItem(LANG_KEY, lang);
  };

  useEffect(() => {
    document.documentElement.lang = siteLang === 'ml' ? 'ml' : 'en';
  }, [siteLang]);

  const pick = (en: string, ml: string, bothSeparator = ' · ') => {
    if (siteLang === 'en') return en;
    if (siteLang === 'ml') return ml;
    return `${en}${bothSeparator}${ml}`;
  };

  return (
    <LanguageContext.Provider value={{ siteLang, setSiteLang, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}
