"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DICTIONARIES, type Dictionary } from "@/lib/i18n/dictionaries";
import type { Currency, Language } from "@/types/database";

interface I18nContextValue {
  language: Language;
  currency: Currency;
  setLanguage: (lang: Language) => void;
  setCurrency: (curr: Currency) => void;
  t: Dictionary;
  formatPrice: (lkr: number, usd: number, discountPercent?: number) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  children,
  initialLanguage = "en",
  initialCurrency = "LKR",
}: {
  children: React.ReactNode;
  initialLanguage?: Language;
  initialCurrency?: Currency;
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const [currency, setCurrencyState] = useState<Currency>(initialCurrency);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("mm_lang") as Language | null;
      const savedCurr = localStorage.getItem("mm_currency") as Currency | null;
      if (savedLang === "en" || savedLang === "si") {
        setLanguageState(savedLang);
      }
      if (savedCurr === "LKR" || savedCurr === "USD") {
        setCurrencyState(savedCurr);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("mm_lang", lang);
      document.cookie = `mm_lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = lang;
    } catch {
      // Ignore
    }
  };

  const setCurrency = (curr: Currency) => {
    setCurrencyState(curr);
    try {
      localStorage.setItem("mm_currency", curr);
      document.cookie = `mm_currency=${curr}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore
    }
  };

  const formatPrice = (lkr: number, usd: number, discountPercent = 0) => {
    const raw = currency === "LKR" ? lkr : usd;
    const finalVal =
      discountPercent > 0 ? Math.round(raw * (1 - discountPercent / 100)) : raw;
    if (currency === "LKR") {
      return `LKR ${finalVal.toLocaleString("en-US")}`;
    }
    return `$${finalVal.toLocaleString("en-US")} USD`;
  };

  return (
    <I18nContext.Provider
      value={{
        language,
        currency,
        setLanguage,
        setCurrency,
        t: DICTIONARIES[language],
        formatPrice,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return ctx;
}
