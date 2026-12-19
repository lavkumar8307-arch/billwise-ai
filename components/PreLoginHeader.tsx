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
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-sky-500 text-base font-extrabold tracking-tight text-white shadow-md shadow-indigo-500/20">
            BW
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                {strings.appName}
              </h1>
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                {strings.tagline}
              </span>
              <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 sm:inline-block">
                Telangana • Electricity &amp; Water
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">{strings.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden text-xs font-medium text-slate-500 sm:inline">
            {strings.languageLabel}:
          </span>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLangChange(opt.code)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  lang === opt.code
                    ? "bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200/80"
                    : "text-slate-600 hover:text-slate-900"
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
