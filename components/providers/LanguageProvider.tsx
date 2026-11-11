"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getDictionary,
  translate,
  type Dictionary,
  type Language,
  type TranslationKey,
} from "@/lib/i18n";
import {
  applyLanguageAttribute,
  flashLanguageTransition,
  LANGUAGE_STORAGE_KEY,
  preferredLanguage,
  readStoredLanguage,
} from "@/lib/preferences";

interface LanguageContextValue {
  language: Language;
  dictionary: Dictionary;
  t: (key: TranslationKey) => string;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  mounted: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // The server-rendered default is Chinese, so the first paint already matches
  // the product default. A stored preference is applied before paint below.
  const [language, setLanguageState] = useState<Language>("cn");
  const [mounted, setMounted] = useState(false);

  useLayoutEffect(() => {
    const resolved = readStoredLanguage() ?? preferredLanguage();
    setLanguageState(resolved);
    applyLanguageAttribute(resolved);
    setMounted(true);
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    applyLanguageAttribute(next);
    flashLanguageTransition();
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures; the session still switches language.
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "en" ? "cn" : "en");
  }, [language, setLanguage]);

  const dictionary = useMemo(() => getDictionary(language), [language]);

  const t = useCallback(
    (key: TranslationKey) => translate(dictionary, key),
    [dictionary],
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        dictionary,
        t,
        setLanguage,
        toggleLanguage,
        mounted,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}
