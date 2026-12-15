"use client";

import type { Language } from "../../systems/Localization";

export default function LanguageSwitch({
  language,
  label,
  onChange,
}: {
  language: Language;
  label: string;
  onChange: (language: Language) => void;
}) {
  return (
    <div className="language-switch" role="group" aria-label={label}>
      {(["id", "en"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={language === option}
          className={language === option ? "is-active" : ""}
          onClick={() => onChange(option)}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
