import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api } from "../api/client.js";
import { domTranslator } from "./domTranslator.js";
import { SUPPORTED_LANGUAGES, normalizeLanguageCode } from "./languages.js";

const STORAGE_LANG_KEY = "fc_preferred_lang";

const LanguageContext = createContext({
  language: "en",
  isTranslating: false,
  languages: SUPPORTED_LANGUAGES,
  setLanguage: () => {},
  syncUserLanguage: () => {},
  t: (text) => text,
});

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      return normalizeLanguageCode(localStorage.getItem(STORAGE_LANG_KEY));
    } catch {
      return "en";
    }
  });
  const [isTranslating, setIsTranslating] = useState(false);
  const authenticatedUserRef = useRef(null);

  useEffect(() => {
    domTranslator.start();
    const unsub = domTranslator.subscribe((status) => {
      setIsTranslating(Boolean(status.isTranslating));
    });
    return () => {
      unsub();
      domTranslator.stop();
    };
  }, []);

  useEffect(() => {
    domTranslator.setLanguage(language);
  }, [language]);

  const setLanguage = useCallback((nextCode, persistToProfile = true) => {
    const normalized = normalizeLanguageCode(nextCode);
    setLanguageState(normalized);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, normalized);
    } catch {
      // ignore storage errors
    }

    if (persistToProfile && authenticatedUserRef.current) {
      api.updateProfile({ preferredLanguage: normalized }).catch(() => {});
    }
  }, []);

  const syncUserLanguage = useCallback((userObj) => {
    authenticatedUserRef.current = userObj || null;
    if (userObj?.preferredLanguage) {
      const serverLang = normalizeLanguageCode(userObj.preferredLanguage);
      let stored;
      try {
        stored = normalizeLanguageCode(localStorage.getItem(STORAGE_LANG_KEY));
      } catch {
        stored = "en";
      }
      // If user had already selected a non-English language on the landing/login page, sync it to their profile;
      // otherwise adopt their saved account language.
      if (stored !== "en" && serverLang === "en") {
        api.updateProfile({ preferredLanguage: stored }).catch(() => {});
      } else if (serverLang !== "en" && stored !== serverLang) {
        setLanguageState(serverLang);
        try {
          localStorage.setItem(STORAGE_LANG_KEY, serverLang);
        } catch {
          // ignore
        }
      }
    }
  }, []);

  const t = useCallback((text) => domTranslator.translateSync(text), []);

  return (
    <LanguageContext.Provider
      value={{
        language,
        isTranslating,
        languages: SUPPORTED_LANGUAGES,
        setLanguage,
        syncUserLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  return useContext(LanguageContext);
}
