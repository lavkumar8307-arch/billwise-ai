"use client";

import type { AuditInput, AuditResult, AuditVerdict, CheckStatus } from "../lib/auditEngine";
import type { UiStrings } from "../lib/i18n";

interface EvidenceCardProps {
  audit: AuditResult;
  input: AuditInput;
  verdictSummary: string;
  escalationSteps: string[];
  strings: UiStrings;
  onOpenExport: () => void;
}

const VERDICT_STYLE: Record<
  AuditVerdict,
  { bg: string; text: string; pill: string; label: string; modeHint: string }
> = {
  billing_error: {
    bg: "border-rose-200 bg-gradient-to-br from-rose-50 via-white to-rose-50/40",
    text: "text-rose-900",
    pill: "bg-rose-100 text-rose-800 border-rose-200",
    label: "Potential Billing Error",
    modeHint: "Action Recommended: Use the generated complaint & evidence pack below.",
  },
  suspicious_spike: {
    bg: "border-amber-200 bg-gradient-to-br from-amber-50 via-white to-amber-50/40",
    text: "text-amber-900",
    pill: "bg-amber-100 text-amber-800 border-amber-200",
    label: "Unusual Spike — Needs Verification",
    modeHint: "Verify physical meter reading & appliance usage before filing a dispute.",
  },
  legitimate_cliff: {
    bg: "border-sky-200 bg-gradient-to-br from-sky-50 via-white to-sky-50/40",
    text: "text-sky-900",
    pill: "bg-sky-100 text-sky-800 border-sky-200",
    label: "Legitimate Tariff Slab Cliff",
    modeHint: "Consumer Protection Mode: Tariff math matches — avoid an unnecessary complaint.",
  },
  verified_accurate: {
    bg: "border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40",
    text: "text-emerald-900",
    pill: "bg-emerald-100 text-emerald-800 border-emerald-200",
    label: "Verified Accurate",
    modeHint: "Consumer Protection Mode: Meter reading and tariff calculation match.",
  },
  unconfirmed: {
    bg: "border-slate-200 bg-gradient-to-br from-slate-50 via-white to-slate-100/40",
    text: "text-slate-900",
    pill: "bg-slate-200 text-slate-800 border-slate-300",
    label: "Needs Verification",
    modeHint: "Upload missing evidence below to complete verification.",
  },
};

function computeTruthScore(audit: AuditResult): number {
  const checks = Object.values(audit.checks);
  if (checks.length === 0) return 50;
  let points = 0;
  for (const c of checks) {
    if (c.status === "pass") points += 20;
    else if (c.status === "unconfirmed") points += 10;
    else points += 4;
  }
  return Math.max(10, Math.min(100, points));
}

function statusBadge(status: CheckStatus, strings: UiStrings) {
  if (status === "pass") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        {strings.statusPass}
      </span>
    );
  }
  if (status === "flag") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        {strings.statusFlag}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      {strings.statusUnconfirmed}
    </span>
  );
}

function rowAccent(status: CheckStatus): string {
  if (status === "pass") return "border-l-emerald-500";
  if (status === "flag") return "border-l-rose-500";
  return "border-l-amber-400";
}

export default function EvidenceCard({
  audit,
  input,
  verdictSummary,
  escalationSteps,
  strings,
  onOpenExport,
}: EvidenceCardProps) {
  const style = VERDICT_STYLE[audit.verdict];
  const truthScore = computeTruthScore(audit);

  const missingEvidence: string[] = [];
  if (input.meterReadingActual === null) missingEvidence.push("Clear physical meter photograph");
  if (input.previousBills.length === 0) missingEvidence.push("Previous 1–3 months' bills");
  if (!input.consumerNo) missingEvidence.push("Consumer / USC / CAN number");
  if (!input.meterSerialPhysical && !input.meterSerialOnBill) {
    missingEvidence.push("Meter serial number verification");
  }

  return (
    <div className="space-y-5">
      <div className={`rounded-2xl border p-6 shadow-xs ${style.bg}`}>
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${style.pill}`}
              >
                {strings.verdictTitle}
              </span>
              <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                {audit.utilityType.toUpperCase()} • {audit.routing.utilityBoard ?? input.utilityBoard ?? "Local"}
              </span>
            </div>

            <h2 className={`mt-2.5 text-2xl font-extrabold tracking-tight ${style.text}`}>
              {style.label}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700">
              {verdictSummary}
            </p>
            <p className="mt-2 text-xs font-medium text-slate-600">{style.modeHint}</p>
          </div>

          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-2xs">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                <span className="text-sm font-extrabold text-slate-900">{truthScore}</span>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Bill Truth Score
                </p>
                <p className="text-xs font-medium text-slate-700">
                  {truthScore}/100 verification index
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenExport}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500"
            >
              {strings.exportComplaintBtn}
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5">
            <p className="text-xs font-medium text-slate-500">{strings.billedLabel}</p>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              ₹{audit.billedAmount.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5">
            <p className="text-xs font-medium text-slate-500">{strings.expectedLabel}</p>
            <p className="mt-1 text-xl font-extrabold text-slate-900">
              {audit.expectedAmount !== null
                ? `₹${audit.expectedAmount.toLocaleString("en-IN")}`
                : "Unconfirmed"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-white/90 p-3.5">
            <p className="text-xs font-medium text-slate-500">{strings.varianceLabel}</p>
            <p
              className={`mt-1 text-xl font-extrabold ${
                audit.varianceRupees !== null && audit.varianceRupees > 0
                  ? "text-rose-700"
                  : "text-slate-900"
              }`}
            >
              {audit.varianceRupees !== null
                ? `${audit.varianceRupees >= 0 ? "+" : ""}₹${audit.varianceRupees.toLocaleString("en-IN")}`
                : "N/A"}
              {audit.variancePercent !== null ? (
                <span className="ml-1.5 text-sm font-semibold text-slate-500">
                  ({audit.variancePercent}%)
                </span>
              ) : null}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">{strings.checksTitle}</h3>
          <span className="text-xs text-slate-500">Rule-based &amp; auditable</span>
        </div>
        <div className="mt-3.5 space-y-2.5">
          {Object.values(audit.checks).map((check) => (
            <div
              key={check.checkId}
              className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200/80 border-l-4 bg-slate-50/50 p-3.5 ${rowAccent(
                check.status
              )}`}
            >
              <div className="max-w-xl">
                <p className="text-sm font-bold text-slate-800">{check.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {check.message}
                </p>
              </div>
              {statusBadge(check.status, strings)}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-slate-900">{strings.evidenceTitle}</h3>
          {missingEvidence.length === 0 ? (
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs font-medium text-emerald-800">
              All core evidence items (meter reading, prior bills, consumer ID) are verified.
            </div>
          ) : (
            <ul className="mt-3 space-y-2 text-xs text-slate-700">
              {missingEvidence.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 rounded-lg bg-amber-50/70 px-3 py-2 text-amber-900"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  <span>Missing: {item}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-slate-500">
            Jurisdiction: <strong className="text-slate-700">{audit.routing.utilityBoard ?? "Confirm on bill"}</strong> •{" "}
            {audit.routing.cgrfForum}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-bold text-slate-900">{strings.escalationTitle}</h3>
          <ol className="mt-3 space-y-2 text-xs text-slate-700">
            {escalationSteps.map((step, idx) => (
              <li key={idx} className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-bold text-indigo-700">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
