"use client";

import { useState } from "react";
import type { AuditInput, AuditResult } from "../lib/auditEngine";
import type { UiStrings } from "../lib/i18n";
import { downloadAuditPdf, type ReportSynthesis } from "../lib/pdfGenerator";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  audit: AuditResult;
  input: AuditInput;
  synthesis: ReportSynthesis;
  strings: UiStrings;
}

export default function ExportModal({
  open,
  onClose,
  audit,
  input,
  synthesis,
  strings,
}: ExportModalProps) {
  const [tab, setTab] = useState<"grievance" | "rti">("grievance");
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!open) return null;

  const activeText =
    tab === "grievance"
      ? synthesis.grievanceDraft
      : synthesis.rtiDraft ?? "RTI draft not required for this verdict.";

  async function handleCopy() {
    await navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handlePdf() {
    setDownloading(true);
    try {
      await downloadAuditPdf(audit, input, synthesis);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            {strings.exportComplaintBtn}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            {strings.closeBtn}
          </button>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setTab("grievance")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === "grievance"
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {strings.grievanceTab}
          </button>
          {synthesis.rtiDraft && (
            <button
              type="button"
              onClick={() => setTab("rti")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === "rti"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {strings.rtiTab}
            </button>
          )}
        </div>

        <textarea
          readOnly
          value={activeText}
          rows={11}
          className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800"
        />

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copied ? strings.copiedLabel : strings.copyDraftBtn}
          </button>
          <button
            type="button"
            disabled={downloading}
            onClick={() => void handlePdf()}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {downloading ? "Generating..." : strings.downloadPdfBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
