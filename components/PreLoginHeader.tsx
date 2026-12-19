"use client";

import type { Lang, UiStrings } from "../lib/i18n";

interface PreLoginHeaderProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  strings: UiStrings;
}

const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
];

export default function PreLoginHeader({
  lang,
  onLangChange,
  strings,
}: PreLoginHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--card)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--ink-btn)] text-sm font-extrabold tracking-tight text-[var(--ink-btn-text)]">
            BW
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-[var(--text)]">
                {strings.appName}
              </h1>
              <span className="rounded-full border border-[var(--line)] bg-[var(--badge-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
                {strings.tagline}
              </span>
              <span className="hidden rounded-full border border-[var(--line)] bg-[var(--badge-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muted)] sm:inline-block">
                Telangana • Electricity &amp; Water
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--muted)]">{strings.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden text-xs font-medium text-[var(--muted)] sm:inline">
            {strings.languageLabel}:
          </span>
          <div className="inline-flex rounded-full border border-[var(--line)] bg-[var(--badge-bg)] p-1">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLangChange(opt.code)}
                className={`min-h-[36px] rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                  lang === opt.code
                    ? "bg-[var(--card)] text-[var(--text)] shadow-xs"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
