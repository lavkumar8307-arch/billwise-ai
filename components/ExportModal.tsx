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

  if (!open) return null;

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="bw-card w-full max-w-2xl p-6 sm:p-7">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <h2 className="text-base font-bold text-[var(--text)]">
            {report.complaintRecommended
              ? strings.exportComplaintBtn
              : "Download Audit Summary"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] rounded-full px-3 py-1 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--badge-bg)] hover:text-[var(--text)]"
          >
            {strings.closeBtn}
          </button>
        </div>

        {report.complaintRecommended ? (
          <textarea
            readOnly
            value={complaintDraft}
            rows={11}
            className="mt-4 w-full rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5 font-mono text-xs text-[var(--text)]"
          />
        ) : (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
            <strong>No complaint needed:</strong> This audit found no billing error. You can
            still download the PDF audit summary for your household records.
          </div>
        )}

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          {report.complaintRecommended && (
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="min-h-[44px] rounded-full border border-[var(--line)] bg-[var(--card)] px-5 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--badge-bg)]"
            >
              {copied ? strings.copiedLabel : strings.copyDraftBtn}
            </button>
          )}
          <button
            type="button"
            disabled={downloading}
            onClick={() => void handlePdf()}
            className="bw-pill-btn disabled:opacity-60"
          >
            {downloading ? "Generating..." : strings.downloadPdfBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
