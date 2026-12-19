"use client";

import { useState } from "react";
import type { UiStrings } from "../lib/i18n";
import { downloadAuditPdf } from "../lib/pdfGenerator";
import type { BillData, FullAuditReport } from "../lib/verdictEngine";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  report: FullAuditReport;
  bill: BillData;
  complaintDraft: string;
  strings: UiStrings;
}

export default function ExportModal({
  open,
  onClose,
  report,
  bill,
  complaintDraft,
  strings,
}: ExportModalProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  if (!open) return null;

  async function handleSaveToSupabase() {
    setSaving(true);
    setSaveMsg(null);
    try {
      const res = await fetch("/api/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          utilityType: report.utilityType,
          utilityBoard: report.tariff?.board_code ?? bill.utilityBoard,
          district: bill.district,
          billingMonth: bill.billingMonth,
          billedUnits: bill.billedUnits,
          billedAmount: report.billedAmount,
          expectedAmount: report.expectedAmount,
          varianceRupees: report.varianceRupees,
          verdict: report.verdict,
          confidence: report.confidence,
          reasons: report.reasons,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: { message?: string } };
      if (!res.ok || !data.ok) {
        throw new Error(data.error?.message || "Could not save audit.");
      }
      setSaveMsg("Saved masked summary to Supabase.");
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(complaintDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handlePdf() {
    setDownloading(true);
    try {
      await downloadAuditPdf(report, bill, complaintDraft);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            {report.complaintRecommended
              ? strings.exportComplaintBtn
              : "Download Audit Summary"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            {strings.closeBtn}
          </button>
        </div>

        {report.complaintRecommended ? (
          <textarea
            readOnly
            value={complaintDraft}
            rows={11}
            className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800"
          />
        ) : (
          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
            <strong>No complaint needed:</strong> This audit found no billing error. You can
            still download the PDF audit summary for your household records.
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveToSupabase()}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Summary (Opt-in)"}
            </button>
            {saveMsg && <span className="text-[11px] text-slate-600">{saveMsg}</span>}
          </div>
          <div className="flex flex-wrap gap-2">
          {report.complaintRecommended && (
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copied ? strings.copiedLabel : strings.copyDraftBtn}
            </button>
          )}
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
    </div>
  );
}
