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

const VERDICT_STYLE: Record<AuditVerdict, { bg: string; text: string; label: string }> = {
  billing_error: {
    bg: "bg-rose-50 border-rose-200",
    text: "text-rose-800",
    label: "Potential Billing Error",
  },
  suspicious_spike: {
    bg: "bg-amber-50 border-amber-200",
    text: "text-amber-800",
    label: "Unusual Spike — Needs Verification",
  },
  legitimate_cliff: {
    bg: "bg-sky-50 border-sky-200",
    text: "text-sky-800",
    label: "Legitimate Tariff Slab Cliff",
  },
  verified_accurate: {
    bg: "bg-emerald-50 border-emerald-200",
    text: "text-emerald-800",
    label: "Verified Accurate",
  },
  unconfirmed: {
    bg: "bg-slate-50 border-slate-200",
    text: "text-slate-800",
    label: "Needs Verification",
  },
};

function statusBadge(status: CheckStatus, strings: UiStrings) {
  if (status === "pass") {
    return (
      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        {strings.statusPass}
      </span>
    );
  }
  if (status === "flag") {
    return (
      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
        {strings.statusFlag}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
      {strings.statusUnconfirmed}
    </span>
  );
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

  const missingEvidence: string[] = [];
  if (input.meterReadingActual === null) missingEvidence.push("Clear physical meter photograph");
  if (input.previousBills.length === 0) missingEvidence.push("Previous 1–3 months' bills");
  if (!input.consumerNo) missingEvidence.push("Consumer / USC / CAN number");
  if (!input.meterSerialPhysical && !input.meterSerialOnBill) {
    missingEvidence.push("Meter serial number verification");
  }

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border p-5 ${style.bg}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {strings.verdictTitle}
            </p>
            <h2 className={`mt-1 text-xl font-bold ${style.text}`}>{style.label}</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-700">{verdictSummary}</p>
          </div>
          <button
            type="button"
            onClick={onOpenExport}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            {strings.exportComplaintBtn}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-white/80 p-3">
            <p className="text-xs text-slate-500">{strings.billedLabel}</p>
            <p className="text-lg font-bold text-slate-900">₹{audit.billedAmount}</p>
          </div>
          <div className="rounded-xl bg-white/80 p-3">
            <p className="text-xs text-slate-500">{strings.expectedLabel}</p>
            <p className="text-lg font-bold text-slate-900">
              {audit.expectedAmount !== null ? `₹${audit.expectedAmount}` : "Unconfirmed"}
            </p>
          </div>
          <div className="rounded-xl bg-white/80 p-3">
            <p className="text-xs text-slate-500">{strings.varianceLabel}</p>
            <p className="text-lg font-bold text-slate-900">
              {audit.varianceRupees !== null
                ? `${audit.varianceRupees >= 0 ? "+" : ""}₹${audit.varianceRupees}`
                : "N/A"}
              {audit.variancePercent !== null ? ` (${audit.variancePercent}%)` : ""}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-bold text-slate-900">{strings.checksTitle}</h3>
        <div className="mt-3 divide-y divide-slate-100">
          {Object.values(audit.checks).map((check) => (
            <div key={check.checkId} className="flex flex-wrap items-start justify-between gap-2 py-3">
              <div className="max-w-xl">
                <p className="text-sm font-semibold text-slate-800">{check.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{check.message}</p>
              </div>
              {statusBadge(check.status, strings)}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900">{strings.evidenceTitle}</h3>
          {missingEvidence.length === 0 ? (
            <p className="mt-2 text-xs text-emerald-700">
              All core evidence items (meter reading, prior bills, consumer ID) are present.
            </p>
          ) : (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
              {missingEvidence.map((item) => (
                <li key={item}>Missing: {item}</li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-slate-500">
            Jurisdiction: {audit.routing.utilityBoard ?? "Confirm on bill"} • {audit.routing.cgrfForum}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900">{strings.escalationTitle}</h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs text-slate-700">
            {escalationSteps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
