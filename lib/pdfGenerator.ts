import type { BillData, FullAuditReport } from "./verdictEngine";

export async function downloadAuditPdf(
  report: FullAuditReport,
  bill: BillData,
  complaintDraft: string
): Promise<void> {
  const html2pdfModule = await import("html2pdf.js");
  const html2pdf = html2pdfModule.default;

  const container = document.createElement("div");
  container.style.padding = "24px";
  container.style.fontFamily = "Arial, sans-serif";
  container.style.color = "#0f172a";
  container.style.maxWidth = "760px";

  const checkRows = report.checks
    .map(
      (c) => `
      <tr>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;font-weight:600;">${escapeHtml(c.title)}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(c.badge)}</td>
        <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(c.summary)}</td>
      </tr>`
    )
    .join("");

  const checklistRows = report.evidenceChecklist
    .map(
      (item) => `<li><strong>[${escapeHtml(item.status)}]</strong> ${escapeHtml(item.document)} — ${escapeHtml(item.whyItMatters)}</li>`
    )
    .join("");

  const docTitle = report.complaintRecommended
    ? "BillWise AI — Complaint & Evidence Pack"
    : "BillWise AI — Preliminary Audit Summary";

  container.innerHTML = `
    <h1 style="font-size:20px;margin:0 0 4px;">${docTitle}</h1>
    <p style="font-size:12px;color:#475569;margin:0 0 14px;">
      Utility: ${escapeHtml(report.utilityType.toUpperCase())} | Board: ${escapeHtml(
        report.tariff?.board_code ?? bill.utilityBoard ?? "N/A"
      )} | District: ${escapeHtml(bill.district)} | Month: ${escapeHtml(bill.billingMonth)} | Consumer: ${escapeHtml(
        bill.consumerNo ?? "Masked"
      )}
    </p>
    <div style="padding:12px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;margin-bottom:14px;">
      <p style="margin:0 0 6px;font-weight:700;">Verdict: ${escapeHtml(report.verdict)} (Confidence: ${escapeHtml(
        report.confidence
      )})</p>
      <p style="margin:0 0 6px;font-size:13px;">Billed: ${
        report.billedAmount !== null ? `₹${report.billedAmount}` : "N/A"
      } | Expected: ${
        report.expectedAmount !== null ? `₹${report.expectedAmount}` : "Unconfirmed"
      } | Variance: ${
        report.varianceRupees !== null ? `₹${report.varianceRupees}` : "N/A"
      }</p>
      <p style="margin:0;font-size:12px;">${escapeHtml(report.reasons.join(" "))}</p>
    </div>
    <h2 style="font-size:14px;margin:0 0 6px;">Verification Checks</h2>
    <table style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:14px;">
      <thead>
        <tr style="background:#e2e8f0;">
          <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Check</th>
          <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Status</th>
          <th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Details</th>
        </tr>
      </thead>
      <tbody>${checkRows}</tbody>
    </table>
    <h2 style="font-size:14px;margin:0 0 6px;">Evidence Checklist</h2>
    <ul style="font-size:11px;padding-left:18px;margin:0 0 14px;">${checklistRows}</ul>
    ${
      report.complaintRecommended
        ? `<h2 style="font-size:14px;margin:0 0 6px;">Pre-Filled Complaint Letter</h2>
           <pre style="white-space:pre-wrap;font-size:11px;padding:10px;border:1px solid #cbd5e1;background:#f8fafc;border-radius:4px;margin:0 0 14px;">${escapeHtml(
             complaintDraft
           )}</pre>`
        : ""
    }
    <p style="font-size:10px;color:#64748b;margin:0;">${escapeHtml(report.disclaimer)} Personal details masked for privacy.</p>
  `;

  await html2pdf()
    .set({
      margin: 10,
      filename: `billwise-${report.complaintRecommended ? "complaint-pack" : "audit-summary"}-${bill.utilityType}-${bill.billingMonth}.pdf`,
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
