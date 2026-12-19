import type { AuditResult, AuditInput } from "./auditEngine";

export interface ReportSynthesis {
  verdictSummary: string;
  escalationSteps: string[];
  grievanceDraft: string;
  rtiDraft: string | null;
  disclaimer: string;
}

export async function downloadAuditPdf(
  audit: AuditResult,
  input: AuditInput,
  synthesis: ReportSynthesis
): Promise<void> {
  const html2pdfModule = await import("html2pdf.js");
  const html2pdf = html2pdfModule.default;

  const container = document.createElement("div");
  container.style.padding = "24px";
  container.style.fontFamily = "Arial, sans-serif";
  container.style.color = "#0f172a";
  container.style.maxWidth = "760px";

  const checkRows = Object.values(audit.checks)
    .map(
      (c) => `
      <tr>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;font-weight:600;">${escapeHtml(c.title)}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;text-transform:uppercase;">${escapeHtml(c.status)}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(c.message)}</td>
      </tr>`
    )
    .join("");

  container.innerHTML = `
    <h1 style="font-size:20px;margin:0 0 4px;">BillWise AI — Utility Bill Audit Report</h1>
    <p style="font-size:12px;color:#475569;margin:0 0 16px;">
      Utility: ${escapeHtml(audit.utilityType.toUpperCase())} | Board: ${escapeHtml(audit.routing.utilityBoard ?? input.utilityBoard ?? "N/A")} | District: ${escapeHtml(audit.routing.districtName)} | Month: ${escapeHtml(input.billingMonth)}
    </p>
    <div style="padding:12px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;margin-bottom:16px;">
      <p style="margin:0 0 6px;font-weight:700;">Verdict: ${escapeHtml(audit.verdict.replace(/_/g, " ").toUpperCase())}</p>
      <p style="margin:0 0 6px;font-size:13px;">Billed: ₹${audit.billedAmount} | Expected: ${audit.expectedAmount !== null ? `₹${audit.expectedAmount}` : "Unconfirmed"}</p>
      <p style="margin:0;font-size:13px;">${escapeHtml(synthesis.verdictSummary)}</p>
    </div>
    <h2 style="font-size:15px;margin:0 0 8px;">Verification Checks</h2>
    <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:16px;">
      <thead>
        <tr style="background:#e2e8f0;">
          <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Check</th>
          <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Status</th>
          <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Details</th>
        </tr>
      </thead>
      <tbody>${checkRows}</tbody>
    </table>
    <h2 style="font-size:15px;margin:0 0 8px;">Complaint / Grievance Draft</h2>
    <pre style="white-space:pre-wrap;font-size:11px;padding:10px;border:1px solid #cbd5e1;background:#f8fafc;border-radius:4px;margin:0 0 16px;">${escapeHtml(synthesis.grievanceDraft)}</pre>
    <p style="font-size:10px;color:#64748b;margin:0;">${escapeHtml(synthesis.disclaimer)}</p>
  `;

  await html2pdf()
    .set({
      margin: 10,
      filename: `billwise-audit-${input.utilityType}-${input.billingMonth}.pdf`,
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    })
    .from(container)
    .save();
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
