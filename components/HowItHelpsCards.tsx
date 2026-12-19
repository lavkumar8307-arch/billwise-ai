"use client";

import type { UiStrings } from "../lib/i18n";
import type { VerdictCode } from "../lib/verdictEngine";

interface HowItHelpsCardsProps {
  strings: UiStrings;
  tariffVerified?: boolean;
  currentVerdict?: VerdictCode | null;
  onScanClick: () => void;
  onCheckClick: () => void;
}

export default function HowItHelpsCards({
  strings,
  tariffVerified = true,
  currentVerdict = null,
  onScanClick,
  onCheckClick,
}: HowItHelpsCardsProps) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-8 pb-6 sm:px-6">
      <h2
        className="max-w-[820px] text-left font-bold tracking-[-0.02em] text-[var(--text)]"
        style={{ fontSize: "clamp(28px, 3.6vw, 44px)", lineHeight: 1.12 }}
      >
        {strings.helpsHeadline}
      </h2>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Scan */}
        <article
          className="bw-card bw-card-hover bw-fade-up flex flex-col justify-between p-7 sm:p-8"
          style={{ animationDelay: "0ms" }}
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--badge-bg)] text-[var(--text)]">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 7V5a2 2 0 0 1 2-2h2M20 7V5a2 2 0 0 0-2-2h-2M4 17v2a2 2 0 0 0 2 2h2M20 17v2a2 2 0 0 1-2 2h-2" />
                <rect x="7" y="9" width="10" height="6" rx="1.5" />
              </svg>
            </div>
            <h3
              className="mt-5 font-extrabold tracking-[-0.025em] text-[var(--text)]"
              style={{ fontSize: "clamp(28px, 2.5vw, 38px)", lineHeight: 1.1 }}
            >
              {strings.card1Title}
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
              {strings.card1Desc}
            </p>
          </div>

          <div className="mt-6 space-y-3 pt-2">
            <div className="relative h-28">
              <div className="bw-mini-tilt-l absolute left-0 top-1 w-44 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-2.5 shadow-sm">
                <p className="text-[10px] font-semibold text-[var(--muted)]">
                  Sample Bill
                </p>
                <p className="mt-0.5 text-xs font-bold text-[var(--text)]">
                  May bill • 185 kWh
                </p>
              </div>
              <div className="bw-mini-tilt-r absolute right-0 bottom-0 w-44 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-2.5 shadow-md">
                <p className="text-[10px] font-semibold text-emerald-700">
                  ✓ Meter Photo
                </p>
                <p className="mt-0.5 text-xs font-bold text-[var(--text)]">
                  Reading: 10,210
                </p>
              </div>
            </div>

            <button type="button" onClick={onScanClick} className="bw-pill-btn w-full">
              <span>{strings.card1Btn}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </article>

        {/* Card 2: Check */}
        <article
          className="bw-card bw-card-hover bw-fade-up flex flex-col justify-between p-7 sm:p-8"
          style={{ animationDelay: "80ms" }}
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--badge-bg)] text-[var(--text)]">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="4" y="3" width="16" height="18" rx="2" />
                <path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2" />
              </svg>
            </div>
            <h3
              className="mt-5 font-extrabold tracking-[-0.025em] text-[var(--text)]"
              style={{ fontSize: "clamp(28px, 2.5vw, 38px)", lineHeight: 1.1 }}
            >
              {strings.card2Title}
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
              {strings.card2Desc}
            </p>
          </div>

          <div className="mt-6 space-y-3 pt-2">
            <div className="bw-mini-tilt-r rounded-2xl border border-[var(--line)] bg-[var(--card)] p-3 shadow-sm">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[var(--muted)]">Billed</span>
                <span className="font-bold text-[var(--text)]">₹915</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-[var(--muted)]">Expected</span>
                <span className="font-bold text-[var(--text)]">₹915</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-[var(--muted)]">Variance</span>
                <span className="font-bold text-emerald-700">₹0</span>
              </div>
              <div className="mt-2.5 flex items-end justify-between gap-2">
                <div className="flex items-end gap-1">
                  <span className="h-3 w-2 rounded-xs bg-slate-300" />
                  <span className="h-4 w-2 rounded-xs bg-slate-300" />
                  <span className="h-6 w-2 rounded-xs bg-[var(--text)]" />
                </div>
                <span className="rounded-full bg-[var(--badge-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text)]">
                  {tariffVerified ? "✓ Tariff verified" : "Demo values"}
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* Card 3: Understand */}
        <article
          className="bw-card bw-card-hover bw-fade-up flex flex-col justify-between p-7 sm:p-8"
          style={{ animationDelay: "160ms" }}
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--badge-bg)] text-[var(--text)]">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.3 1 2.3h6c0-1 .3-1.8 1-2.3A7 7 0 0 0 12 2Z" />
              </svg>
            </div>
            <h3
              className="mt-5 font-extrabold tracking-[-0.025em] text-[var(--text)]"
              style={{ fontSize: "clamp(28px, 2.5vw, 38px)", lineHeight: 1.1 }}
            >
              {strings.card3Title}
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
              {strings.card3Desc}
            </p>
          </div>

          <div className="mt-6 space-y-3 pt-2">
            <div className="bw-mini-tilt-l rounded-2xl border border-[var(--line)] bg-[var(--card)] p-3 shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                Why it rose (sample)
              </p>
              <div className="mt-1.5 flex items-center justify-between text-[11px]">
                <span className="text-[var(--text)]">Higher usage</span>
                <span className="font-bold text-[var(--text)]">+₹510</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-[var(--text)]">Slab jump</span>
                <span className="font-bold text-[var(--text)]">+₹145</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  ✓ Bill Correct
                </span>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  ↑ Explained High
                </span>
              </div>
            </div>
          </div>
        </article>

        {/* Card 4: Act */}
        <article
          className="bw-card bw-card-hover bw-fade-up flex flex-col justify-between p-7 sm:p-8"
          style={{ animationDelay: "240ms" }}
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--badge-bg)] text-[var(--text)]">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <h3
              className="mt-5 font-extrabold tracking-[-0.025em] text-[var(--text)]"
              style={{ fontSize: "clamp(28px, 2.5vw, 38px)", lineHeight: 1.1 }}
            >
              {strings.card4Title}
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
              {strings.card4Desc}
            </p>
          </div>

          <div className="mt-6 space-y-3 pt-2">
            <div className="bw-mini-tilt-r rounded-2xl border border-[var(--line)] bg-[var(--card)] p-3 shadow-sm">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[var(--text)]">Current bill copy</span>
                <span className="font-bold text-emerald-700">Provided</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="text-[var(--text)]">Dated meter photo</span>
                <span className="font-bold text-amber-700">Missing</span>
              </div>
            </div>

            <button type="button" onClick={onCheckClick} className="bw-pill-btn w-full">
              <span>
                {currentVerdict === "BILL_CORRECT"
                  ? "No complaint needed"
                  : strings.card4Btn}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
