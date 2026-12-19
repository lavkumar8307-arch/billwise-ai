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
  { bg: string; text: string; pill: string; title: string; icon: string }
> = {
  BILL_CORRECT: {
    bg: "border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40",
    text: "text-emerald-900",
    pill: "bg-emerald-100 text-emerald-800 border-emerald-200",
    title: "Your Bill Is Correct — No Complaint Needed",
    icon: "✓",
  },
  LIKELY_ERROR: {
    bg: "border-rose-200 bg-gradient-to-br from-rose-50 via-white to-rose-50/40",
    text: "text-rose-900",
    pill: "bg-rose-100 text-rose-800 border-rose-200",
    title: "Likely Billing Error Detected",
    icon: "!",
  },
  EXPLAINED_BUT_HIGH: {
    bg: "border-amber-200 bg-gradient-to-br from-amber-50 via-white to-sky-50/40",
    text: "text-amber-950",
    pill: "bg-amber-100 text-amber-900 border-amber-200",
    title: "Bill Math Is Correct, But Much Higher Than Usual",
    icon: "↑",
  },
  CANNOT_VERIFY: {
    bg: "border-slate-300 bg-gradient-to-br from-slate-100 via-white to-slate-50",
    text: "text-slate-900",
    pill: "bg-slate-200 text-slate-800 border-slate-300",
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
    <div className="space-y-5">
      {report.utilityMismatchWarning && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
          ⚠ {report.utilityMismatchWarning}
        </div>
      )}

      {/* Task 4: Top "Why your bill rose" Card */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50/70 via-white to-sky-50/60 p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-indigo-900">
            Why Your Bill Rose
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakSummary(plainWhy, lang)}
              className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              🔊 Read Aloud
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              🖨 Print / Save
            </button>
          </div>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-slate-800">{plainWhy}</p>

        {report.whyItRose.drivers.length > 0 && (
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {report.whyItRose.drivers.map((d) => (
              <div
                key={d.id}
                className="rounded-xl border border-indigo-100 bg-white p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">{d.label}</span>
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-extrabold text-indigo-700">
                    +₹{d.rupeeImpact.toLocaleString("en-IN")}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-600">{d.explanation}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Task 1: Strict 4-State Verdict Card */}
      <div className={`rounded-2xl border p-6 shadow-xs ${style.bg}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${style.pill}`}
              >
                <span>{style.icon}</span>
                <span>{report.verdict.replace(/_/g, " ")}</span>
              </span>
              <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200">
                Confidence: {report.confidence}
              </span>
              <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                {report.utilityType.toUpperCase()} ({report.unitLabel})
              </span>
            </div>

            <h2 className={`mt-2.5 text-xl font-extrabold sm:text-2xl ${style.text}`}>
              {style.title}
            </h2>

            <ul className="mt-2.5 space-y-1 text-xs text-slate-700">
              {report.reasons.map((r, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onOpenExport}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition ${
                report.complaintRecommended
                  ? "bg-rose-600 hover:bg-rose-500"
                  : "bg-indigo-600 hover:bg-indigo-500"
              }`}
            >
              {report.complaintRecommended
                ? strings.exportComplaintBtn
                : "Download Audit Summary"}
            </button>
          </div>
        </div>

        {/* Billed vs Expected vs Variance */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5">
            <p className="text-xs font-medium text-slate-500">{strings.billedLabel}</p>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              {report.billedAmount !== null
                ? `₹${report.billedAmount.toLocaleString("en-IN")}`
                : "N/A"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5">
            <p className="text-xs font-medium text-slate-500">{strings.expectedLabel}</p>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              {report.expectedAmount !== null
                ? `₹${report.expectedAmount.toLocaleString("en-IN")}`
                : "Cannot Verify"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5">
            <p className="text-xs font-medium text-slate-500">{strings.varianceLabel}</p>
            <p
              className={`mt-1 text-xl font-extrabold ${
                report.varianceRupees !== null && Math.abs(report.varianceRupees) > 10
                  ? "text-rose-700"
                  : "text-slate-900"
              }`}
            >
              {report.varianceRupees !== null
                ? `${report.varianceRupees >= 0 ? "+" : ""}₹${report.varianceRupees.toLocaleString("en-IN")}`
                : "N/A"}
              {report.variancePercent !== null && (
                <span className="ml-1.5 text-xs font-semibold text-slate-500">
                  ({report.variancePercent}%)
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Tariff Source & "How we calculated this" expander (Task 2 + Task 9) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 text-[11px] text-slate-600">
          <div>
            {report.tariff ? (
              <span>
                <strong>Tariff source:</strong> {report.tariff.source_name} •{" "}
                <strong>Last verified:</strong> {report.tariff.last_verified_date}
                {!report.tariff.verified && (
                  <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">
                    Tariff not verified, using demo values
                  </span>
                )}
              </span>
            ) : (
              <span>
                Tariff unavailable for {bill.utilityBoard || bill.district} — showing{" "}
                <strong>CANNOT_VERIFY</strong>.
              </span>
            )}
          </div>
          {report.calculation && (
            <button
              type="button"
              onClick={() => setShowFormula((v) => !v)}
              className="font-semibold text-indigo-700 hover:underline"
            >
              {showFormula ? "Hide formula ▲" : "How we calculated this ▼"}
            </button>
          )}
        </div>

        {showFormula && report.calculation && (
          <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4 text-xs">
            <p className="font-bold text-slate-800">
              {report.calculation.bracketLabel} ({report.calculation.billingDays} days,
              factor {report.calculation.prorationFactor}×)
            </p>
            <table className="mt-2 w-full border-collapse text-left text-[11px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1">Slab</th>
                  <th className="py-1">Units ({report.unitLabel})</th>
                  <th className="py-1">Rate</th>
                  <th className="py-1 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {report.calculation.slabBreakdown.map((s) => (
                  <tr key={s.label} className="border-b border-slate-100">
                    <td className="py-1 font-medium">{s.label}</td>
                    <td className="py-1">{s.unitsInSlab}</td>
                    <td className="py-1">₹{s.ratePerUnit}</td>
                    <td className="py-1 text-right font-semibold">₹{s.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-slate-600">
              <span>Fixed: ₹{report.calculation.fixedCharges}</span>
              <span>Customer: ₹{report.calculation.customerCharges}</span>
              <span>Surcharges: ₹{report.calculation.surcharges}</span>
              <span>Duty/Cess: ₹{report.calculation.taxesOrCess}</span>
              <span>Subsidy: -₹{report.calculation.subsidyApplied}</span>
              <span className="font-bold text-slate-900">
                Total: ₹{report.calculation.total}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Task 5: Checks */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900">{strings.checksTitle}</h3>
        <div className="mt-3 space-y-2.5">
          {report.checks.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
            >
              <div className="max-w-xl">
                <p className="text-sm font-bold text-slate-800">{c.title}</p>
                <p className="mt-0.5 text-xs text-slate-700">{c.summary}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{c.detail}</p>
              </div>
              {badgeUi(c.badge)}
            </div>
          ))}
        </div>
      </div>

      {/* Task 6: Evidence & Action Checklist + Next Steps + Utility-Specific Escalation */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-slate-900">{strings.evidenceTitle}</h3>
          <ul className="mt-3 space-y-2 text-xs">
            {report.evidenceChecklist.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800">{item.document}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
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
                <p className="mt-0.5 text-[11px] text-slate-500">{item.whyItMatters}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900">{report.nextStepsTitle}</h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
              {report.nextSteps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900">
              {report.utilityType === "water"
                ? "Water Grievance Escalation (HMWSSB)"
                : "Electricity Grievance Escalation"}
            </h3>
            <ol className="mt-2.5 space-y-1.5 text-xs text-slate-700">
              {report.escalationLadder.map((step, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-bold text-indigo-700">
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
