import { Globe } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext.jsx";
import "./LanguageSwitcher.css";

export default function LanguageSwitcher({ variant = "default", onAfterChange }) {
  const { language, languages, setLanguage, isTranslating } = useLanguage();

  const handleChange = (e) => {
    const next = e.target.value;
    setLanguage(next);
    if (onAfterChange) {
      onAfterChange(next);
    }
  };

  return (
    <div
      className={`fc-lang-switcher fc-lang-${variant}`}
      data-no-translate="true"
      title="Select website language"
    >
      <Globe size={15} className="fc-lang-icon" />
      <select
        aria-label="Website Language"
        value={language}
        onChange={handleChange}
        data-no-translate="true"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code} data-no-translate="true">
            {lang.nativeName}
            {lang.code !== "en" ? ` (${lang.name})` : ""}
          </option>
        ))}
      </select>
      {isTranslating && <span className="fc-lang-dot" aria-hidden="true" />}
    </div>
  );
}
