"use client";

import { useState } from "react";
import type { UiStrings } from "../lib/i18n";
import type {
  BillData,
  CheckBadge,
  FullAuditReport,
  LangCode,
  VerdictCode,
} from "../lib/verdictEngine";

interface EvidenceCardProps {
  report: FullAuditReport;
  bill: BillData;
  lang: LangCode;
  strings: UiStrings;
  onOpenExport: () => void;
}

const VERDICT_STYLE: Record<
  VerdictCode,
  { border: string; pill: string; title: string; icon: string }
> = {
  BILL_CORRECT: {
    border: "!border-emerald-300",
    pill: "bg-emerald-50 text-emerald-800 border-emerald-200",
    title: "Your Bill Is Correct — No Complaint Needed",
    icon: "✓",
  },
  LIKELY_ERROR: {
    border: "!border-rose-300",
    pill: "bg-rose-50 text-rose-800 border-rose-200",
    title: "Likely Billing Error Detected",
    icon: "!",
  },
  EXPLAINED_BUT_HIGH: {
    border: "!border-amber-300",
    pill: "bg-amber-50 text-amber-900 border-amber-200",
    title: "Bill Math Is Correct, But Much Higher Than Usual",
    icon: "↑",
  },
  CANNOT_VERIFY: {
    border: "!border-slate-300",
    pill: "bg-slate-100 text-slate-800 border-slate-300",
    title: "Cannot Verify Yet — More Information Needed",
    icon: "?",
  },
};

function badgeUi(badge: CheckBadge) {
  if (badge === "PASS") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        <span>✓</span> Pass
      </span>
    );
  }
  if (badge === "FLAG") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
        <span>!</span> Flag
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
      <span>?</span> Needs Data
    </span>
  );
}

function speakSummary(text: string, lang: LangCode) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang === "te" ? "te-IN" : lang === "hi" ? "hi-IN" : "en-IN";
  window.speechSynthesis.speak(utter);
}

export default function EvidenceCard({
  report,
  bill,
  lang,
  strings,
  onOpenExport,
}: EvidenceCardProps) {
  const [showFormula, setShowFormula] = useState(false);
  const style = VERDICT_STYLE[report.verdict];
  const plainWhy = report.whyItRose.plainSummary[lang] ?? report.whyItRose.plainSummary.en;

  return (
    <div className="space-y-6">
      {report.utilityMismatchWarning && (
        <div className="bw-card border-amber-300 bg-amber-50 px-5 py-3.5 text-xs font-semibold text-amber-900">
          ⚠ {report.utilityMismatchWarning}
        </div>
      )}

      {/* Top "Why your bill rose" Card */}
      <div className="bw-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
            Why Your Bill Rose
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakSummary(plainWhy, lang)}
              className="min-h-[36px] rounded-full border border-[var(--line)] bg-[var(--badge-bg)] px-3.5 py-1 text-xs font-semibold text-[var(--text)] hover:opacity-80"
            >
              🔊 Read Aloud
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[36px] rounded-full border border-[var(--line)] bg-[var(--badge-bg)] px-3.5 py-1 text-xs font-semibold text-[var(--text)] hover:opacity-80"
            >
              🖨 Print / Save
            </button>
          </div>
        </div>

        <p className="mt-3 text-base leading-relaxed text-[var(--text)]">{plainWhy}</p>

        {report.whyItRose.drivers.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {report.whyItRose.drivers.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text)]">{d.label}</span>
                  <span className="rounded-full bg-[var(--card)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--text)] ring-1 ring-[var(--line)]">
                    +₹{d.rupeeImpact.toLocaleString("en-IN")}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--muted)]">{d.explanation}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Strict 4-State Verdict Card */}
      <div className={`bw-card p-6 sm:p-8 ${style.border}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase ${style.pill}`}
              >
                <span>{style.icon}</span>
                <span>{report.verdict.replace(/_/g, " ")}</span>
              </span>
              <span className="rounded-full border border-[var(--line)] bg-[var(--badge-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text)]">
                Confidence: {report.confidence}
              </span>
              <span className="rounded-full border border-[var(--line)] bg-[var(--badge-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
                {report.utilityType.toUpperCase()} ({report.unitLabel})
              </span>
            </div>

            <h2 className="mt-3 text-xl font-extrabold tracking-tight text-[var(--text)] sm:text-2xl">
              {style.title}
            </h2>

            <ul className="mt-3 space-y-1.5 text-xs text-[var(--muted)]">
              {report.reasons.map((r, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--muted)]" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <button type="button" onClick={onOpenExport} className="bw-pill-btn">
            {report.complaintRecommended
              ? strings.exportComplaintBtn
              : "Download Audit Summary"}
          </button>
        </div>

        {/* Billed vs Expected vs Variance */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
            <p className="text-xs font-medium text-[var(--muted)]">{strings.billedLabel}</p>
            <p className="mt-1 text-xl font-extrabold text-[var(--text)]">
              {report.billedAmount !== null
                ? `₹${report.billedAmount.toLocaleString("en-IN")}`
                : "N/A"}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
            <p className="text-xs font-medium text-[var(--muted)]">{strings.expectedLabel}</p>
            <p className="mt-1 text-xl font-extrabold text-[var(--text)]">
              {report.expectedAmount !== null
                ? `₹${report.expectedAmount.toLocaleString("en-IN")}`
                : "Cannot Verify"}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
            <p className="text-xs font-medium text-[var(--muted)]">{strings.varianceLabel}</p>
            <p
              className={`mt-1 text-xl font-extrabold ${
                report.varianceRupees !== null && Math.abs(report.varianceRupees) > 10
                  ? "text-rose-600"
                  : "text-[var(--text)]"
              }`}
            >
              {report.varianceRupees !== null
                ? `${report.varianceRupees >= 0 ? "+" : ""}₹${report.varianceRupees.toLocaleString("en-IN")}`
                : "N/A"}
              {report.variancePercent !== null && (
                <span className="ml-1.5 text-xs font-semibold text-[var(--muted)]">
                  ({report.variancePercent}%)
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Tariff Source & Formula Expander */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3.5 text-[11px] text-[var(--muted)]">
          <div>
            {report.tariff ? (
              <span>
                <strong className="text-[var(--text)]">Tariff source:</strong>{" "}
                {report.tariff.source_name} •{" "}
                <strong className="text-[var(--text)]">Last verified:</strong>{" "}
                {report.tariff.last_verified_date}
                {!report.tariff.verified && (
                  <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                    Tariff not verified, using demo values
                  </span>
                )}
              </span>
            ) : (
              <span>
                Tariff unavailable for {bill.utilityBoard || bill.district} — showing{" "}
                <strong className="text-[var(--text)]">CANNOT_VERIFY</strong>.
              </span>
            )}
          </div>
          {report.calculation && (
            <button
              type="button"
              onClick={() => setShowFormula((v) => !v)}
              className="font-semibold text-[var(--text)] underline underline-offset-2"
            >
              {showFormula ? "Hide formula ▲" : "How we calculated this ▼"}
            </button>
          )}
        </div>

        {showFormula && report.calculation && (
          <div className="mt-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-xs">
            <p className="font-bold text-[var(--text)]">
              {report.calculation.bracketLabel} ({report.calculation.billingDays} days,
              factor {report.calculation.prorationFactor}×)
            </p>
            <table className="mt-2 w-full border-collapse text-left text-[11px]">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                  <th className="py-1">Slab</th>
                  <th className="py-1">Units ({report.unitLabel})</th>
                  <th className="py-1">Rate</th>
                  <th className="py-1 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {report.calculation.slabBreakdown.map((s) => (
                  <tr key={s.label} className="border-b border-[var(--line)]">
                    <td className="py-1 font-medium text-[var(--text)]">{s.label}</td>
                    <td className="py-1 text-[var(--muted)]">{s.unitsInSlab}</td>
                    <td className="py-1 text-[var(--muted)]">₹{s.ratePerUnit}</td>
                    <td className="py-1 text-right font-semibold text-[var(--text)]">
                      ₹{s.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-[var(--muted)]">
              <span>Fixed: ₹{report.calculation.fixedCharges}</span>
              <span>Customer: ₹{report.calculation.customerCharges}</span>
              <span>Surcharges: ₹{report.calculation.surcharges}</span>
              <span>Duty/Cess: ₹{report.calculation.taxesOrCess}</span>
              <span>Subsidy: -₹{report.calculation.subsidyApplied}</span>
              <span className="font-bold text-[var(--text)]">
                Total: ₹{report.calculation.total}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Checks */}
      <div className="bw-card p-6 sm:p-8">
        <h3 className="text-base font-bold text-[var(--text)]">{strings.checksTitle}</h3>
        <div className="mt-4 space-y-3">
          {report.checks.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4"
            >
              <div className="max-w-xl">
                <p className="text-sm font-bold text-[var(--text)]">{c.title}</p>
                <p className="mt-0.5 text-xs text-[var(--text)]">{c.summary}</p>
                <p className="mt-0.5 text-[11px] text-[var(--muted)]">{c.detail}</p>
              </div>
              {badgeUi(c.badge)}
            </div>
          ))}
        </div>
      </div>

      {/* Checklist + Next Steps + Escalation */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="bw-card p-6 sm:p-7">
          <h3 className="text-base font-bold text-[var(--text)]">{strings.evidenceTitle}</h3>
          <ul className="mt-4 space-y-2.5 text-xs">
            {report.evidenceChecklist.map((item) => (
              <li
                key={item.id}
                className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[var(--text)]">{item.document}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      item.status === "Provided"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.status === "Missing"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--muted)]">{item.whyItMatters}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-5">
          <div className="bw-card p-6 sm:p-7">
            <h3 className="text-base font-bold text-[var(--text)]">{report.nextStepsTitle}</h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-[var(--muted)]">
              {report.nextSteps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="bw-card p-6 sm:p-7">
            <h3 className="text-base font-bold text-[var(--text)]">
              {report.utilityType === "water"
                ? "Water Grievance Escalation (HMWSSB)"
                : "Electricity Grievance Escalation"}
            </h3>
            <ol className="mt-3 space-y-2 text-xs text-[var(--muted)]">
              {report.escalationLadder.map((step, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--badge-bg)] text-[11px] font-bold text-[var(--text)]">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
