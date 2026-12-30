import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import type { Locale } from "../../domain/criteria.ts";
import { getStoredLocale, parseLocale, setStoredLocale } from "./locale-storage.ts";

const LocaleContext = createContext<
  | {
      locale: Locale;
      setLocale: (locale: Locale) => void;
      toggleLocale: () => void;
    }
  | undefined
>(undefined);

export const LocaleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlLocale = parseLocale(searchParams.get("lang"));
  const [lastLocale, setLastLocale] = useState<Locale>(() => urlLocale ?? getStoredLocale());

  // Keep the language of a shared `?lang=` link on later pages without saving it as a preference.
  if (urlLocale !== null && urlLocale !== lastLocale) setLastLocale(urlLocale);

  const locale = urlLocale ?? lastLocale;

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      setStoredLocale(next);
      setSearchParams(
        (prev) => {
          const updated = new URLSearchParams(prev);
          updated.set("lang", next);
          return updated;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const toggleLocale = useCallback(() => {
    setLocale(locale === "ja" ? "en" : "ja");
  }, [locale, setLocale]);

  const value = useMemo(
    () => ({ locale, setLocale, toggleLocale }),
    [locale, setLocale, toggleLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

export default LocaleContext;
