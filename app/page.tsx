"use client";

import { useState } from "react";
import ApplianceSliders from "../components/ApplianceSliders";
import CameraScanner, {
  type AttachmentKind,
  type UploadedAttachment,
} from "../components/CameraScanner";
import EvidenceCard from "../components/EvidenceCard";
import ExportModal from "../components/ExportModal";
import HowItHelpsCards from "../components/HowItHelpsCards";
import PreLoginHeader from "../components/PreLoginHeader";
import WaterfallChart from "../components/WaterfallChart";
import { getStrings, type Lang } from "../lib/i18n";
import { DEMO_SCENARIOS, type DemoScenario } from "../lib/syntheticGenerator";
import type { UtilityKind } from "../lib/tariffs";
import type { BillData, FullAuditReport, MeterData } from "../lib/verdictEngine";

interface ApiV2Audited {
  ok: true;
  status: "audited";
  report: FullAuditReport;
  bill: BillData;
  meter: MeterData;
  complaintDraft: string;
}

interface ApiV2NeedsConfirm {
  ok: true;
  status: "needs_confirmation";
  confidenceScore: number;
  draftBill: BillData;
  draftMeter: MeterData;
}

interface ApiError {
  ok?: false;
  error?: { message?: string };
}

function toneClass(tone: DemoScenario["badgeTone"]): string {
  if (tone === "red") return "border-rose-200 bg-rose-50 text-rose-800";
  if (tone === "green") return "border-emerald-200 bg-emerald-50 text-emerald-800";
  if (tone === "amber") return "border-amber-200 bg-amber-50 text-amber-900";
  return "border-slate-300 bg-slate-100 text-slate-800";
}

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("en");
  const strings = getStrings(lang);

  const [tab, setTab] = useState<"demo" | "upload">("demo");
  const [selectedDemoId, setSelectedDemoId] = useState(DEMO_SCENARIOS[0].id);

  // Upload mode state
  const [attachments, setAttachments] = useState<
    Partial<Record<AttachmentKind, UploadedAttachment>>
  >({});
  const [utilityType, setUtilityType] = useState<UtilityKind>("electricity");
  const [district, setDistrict] = useState("Hyderabad");
  const [pinCode, setPinCode] = useState("500081");

  // Confidence / Review Gate state
  const [draftBill, setDraftBill] = useState<BillData | null>(null);
  const [draftMeter, setDraftMeter] = useState<MeterData | null>(null);
  const [ocrConfidence, setOcrConfidence] = useState<number | null>(null);

  // Audit result state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [report, setReport] = useState<FullAuditReport | null>(null);
  const [auditedBill, setAuditedBill] = useState<BillData | null>(null);
  const [auditedMeter, setAuditedMeter] = useState<MeterData | null>(null);
  const [complaintDraft, setComplaintDraft] = useState<string>("");
  const [exportOpen, setExportOpen] = useState(false);

  function handleAttachmentChange(
    kind: AttachmentKind,
    file: UploadedAttachment | null
  ) {
    setAttachments((prev) => {
      const next = { ...prev };
      if (file) next[kind] = file;
      else delete next[kind];
      return next;
    });
  }

  async function callAuditApi(body: Record<string, unknown>) {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/v2/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as ApiV2Audited | ApiV2NeedsConfirm | ApiError;

      if (!res.ok || !data || data.ok !== true) {
        const errData = data as ApiError;
        throw new Error(errData?.error?.message || `Audit failed (${res.status})`);
      }

      if (data.status === "needs_confirmation") {
        setDraftBill(data.draftBill);
        setDraftMeter(data.draftMeter);
        setOcrConfidence(data.confidenceScore);
        setReport(null);
      } else {
        setDraftBill(null);
        setDraftMeter(null);
        setReport(data.report);
        setAuditedBill(data.bill);
        setAuditedMeter(data.meter);
        setComplaintDraft(data.complaintDraft);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  function runDemo(scenario: DemoScenario) {
    setSelectedDemoId(scenario.id);
    void callAuditApi({
      mode: "synthetic",
      lang,
      bill: scenario.bill,
      meter: scenario.meter,
    });
  }

  function runUploadExtract() {
    const list = Object.values(attachments).filter(
      (a): a is UploadedAttachment => Boolean(a)
    );
    if (list.length === 0) {
      setErrorMsg("Please upload or capture at least one bill photo or PDF.");
      return;
    }
    void callAuditApi({
      mode: "extract_and_audit",
      lang,
      attachments: list.map(({ kind, mimeType, base64Data }) => ({
        kind,
        mimeType,
        base64Data,
      })),
      userContext: { utilityType, district, pinCode },
    });
  }

  function openManualEntry() {
    setDraftBill({
      utilityType,
      utilityBoard: utilityType === "water" ? "HMWSSB" : "TGSPDCL",
      district,
      pinCode,
      consumerNo: "",
      billingMonth: new Date().toISOString().slice(0, 7),
      billingDays: 30,
      billReadingDate: new Date().toISOString().slice(0, 10),
      previousReading: null,
      currentReadingBilled: null,
      billedUnits: null,
      billedAmount: null,
      readingType: "actual",
      previousBills: [],
    });
    setDraftMeter({
      meterReadingActual: null,
      meterPhotoDate: new Date().toISOString().slice(0, 10),
      meterSerialPhysical: null,
    });
    setOcrConfidence(null);
    setErrorMsg(null);
  }

  function confirmAndRunAudit() {
    if (!draftBill) return;
    void callAuditApi({
      mode: "audit_only",
      lang,
      bill: draftBill,
      meter: draftMeter ?? { meterReadingActual: null },
      confirmed: true,
    });
  }

  function handleLangSwitch(newLang: Lang) {
    setLang(newLang);
    if (auditedBill && report) {
      void callAuditApi({
        mode: "audit_only",
        lang: newLang,
        bill: auditedBill,
        meter: auditedMeter ?? { meterReadingActual: null },
        confirmed: true,
      });
    }
  }

  function scrollToAudit(targetTab: "demo" | "upload") {
    setTab(targetTab);
    document.getElementById("audit")?.scrollIntoView({ behavior: "smooth" });
  }

  const activeStep = report ? 3 : draftBill ? 2 : 1;

  return (
    <div className="bw-ui min-h-screen bg-[var(--bg)] pb-20 text-[var(--text)]">
      <PreLoginHeader lang={lang} onLangChange={handleLangSwitch} strings={strings} />

      {/* Four Illustrated Cards Section (Scan / Check / Understand / Act) */}
      <HowItHelpsCards
        strings={strings}
        tariffVerified={report?.tariff?.verified ?? true}
        currentVerdict={report?.verdict ?? null}
        onScanClick={() => scrollToAudit("upload")}
        onCheckClick={() => {
          if (report) setExportOpen(true);
          else scrollToAudit("demo");
        }}
      />

      <main id="audit" className="mx-auto mt-6 max-w-6xl space-y-6 px-4 sm:px-6">
        {/* Clean Pill Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-full border border-[var(--line)] bg-[var(--card)] px-6 py-3 shadow-2xs">
          {[
            { num: 1, label: "1. Select Demo or Scan Bill" },
            { num: 2, label: "2. Review Extracted Values" },
            { num: 3, label: "3. Honest Audit & Next Steps" },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2.5 text-xs">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full font-bold ${
                  activeStep >= s.num
                    ? "bg-[var(--ink-btn)] text-[var(--ink-btn-text)]"
                    : "bg-[var(--badge-bg)] text-[var(--muted)]"
                }`}
              >
                {s.num}
              </span>
              <span
                className={
                  activeStep >= s.num
                    ? "font-semibold text-[var(--text)]"
                    : "font-medium text-[var(--muted)]"
                }
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Input Section */}
        <section className="bw-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab("demo")}
                className={`min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold transition ${
                  tab === "demo"
                    ? "bg-[var(--ink-btn)] text-[var(--ink-btn-text)]"
                    : "bg-[var(--badge-bg)] text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {strings.demoTab} (6)
              </button>
              <button
                type="button"
                onClick={() => setTab("upload")}
                className={`min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold transition ${
                  tab === "upload"
                    ? "bg-[var(--ink-btn)] text-[var(--ink-btn-text)]"
                    : "bg-[var(--badge-bg)] text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {strings.uploadTab}
              </button>
            </div>
            {loading && (
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--badge-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text)]">
                <span className="h-2 w-2 animate-ping rounded-full bg-[var(--text)]" />
                {strings.auditingBtn}
              </span>
            )}
          </div>

          {tab === "demo" ? (
            <div className="mt-5 space-y-4">
              <p className="text-xs font-medium text-[var(--muted)]">
                {strings.selectPresetLabel}
              </p>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {DEMO_SCENARIOS.map((sc) => {
                  const isSelected = selectedDemoId === sc.id && Boolean(report);
                  const unit = sc.utilityType === "electricity" ? "kWh" : "KL";
                  return (
                    <div
                      key={sc.id}
                      className={`bw-card bw-card-hover flex flex-col justify-between p-6 text-left ${
                        isSelected ? "!border-2 !border-[var(--text)]" : ""
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${toneClass(
                              sc.badgeTone
                            )}`}
                          >
                            {sc.expectedVerdictLabel}
                          </span>
                          <span className="rounded-full bg-[var(--badge-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
                            {sc.bill.billedUnits ?? "?"} {unit} • ₹
                            {sc.bill.billedAmount?.toLocaleString("en-IN") ?? "?"}
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-extrabold tracking-tight text-[var(--text)]">
                          {sc.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                          {sc.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => runDemo(sc)}
                        className="bw-pill-btn mt-5 w-full"
                      >
                        <span>{strings.runAuditBtn}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              <div className="grid gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text)]">
                    Utility
                  </label>
                  <select
                    value={utilityType}
                    onChange={(e) => setUtilityType(e.target.value as UtilityKind)}
                    className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-medium text-[var(--text)]"
                  >
                    <option value="electricity">{strings.utilityElectricity}</option>
                    <option value="water">{strings.utilityWater}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text)]">
                    {strings.districtLabel}
                  </label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-medium text-[var(--text)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text)]">
                    {strings.pinCodeLabel}
                  </label>
                  <input
                    type="text"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-medium text-[var(--text)]"
                  />
                </div>
              </div>

              <CameraScanner
                strings={strings}
                attachments={attachments}
                onChange={handleAttachmentChange}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-[var(--muted)]">
                  🔒 Privacy: Files are processed only for this audit and are not stored.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={openManualEntry}
                    className="min-h-[44px] rounded-full border border-[var(--line)] bg-[var(--card)] px-5 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--badge-bg)]"
                  >
                    Enter Values Manually
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={runUploadExtract}
                    className="bw-pill-btn disabled:opacity-60"
                  >
                    {loading ? strings.auditingBtn : "Scan & Review Values"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              {errorMsg}
            </div>
          )}
        </section>

        {/* Extracted Values Review Step */}
        {draftBill && draftMeter && (
          <section className="bw-card border-amber-300 bg-amber-50/40 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--text)]">
                  {strings.confirmHeading}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--muted)]">{strings.confirmSub}</p>
              </div>
              {ocrConfidence !== null && (
                <span className="rounded-full border border-amber-300 bg-[var(--card)] px-3 py-1 text-xs font-bold text-amber-900">
                  OCR Confidence: {Math.round(ocrConfidence * 100)}%
                </span>
              )}
            </div>

            <div className="mt-4 grid gap-3.5 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text)]">
                  Utility Board
                </label>
                <input
                  type="text"
                  value={draftBill.utilityBoard ?? ""}
                  onChange={(e) =>
                    setDraftBill({ ...draftBill, utilityBoard: e.target.value })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs text-[var(--text)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text)]">
                  {strings.billedUnitsLabel}
                </label>
                <input
                  type="number"
                  value={draftBill.billedUnits ?? ""}
                  onChange={(e) =>
                    setDraftBill({
                      ...draftBill,
                      billedUnits: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs text-[var(--text)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text)]">
                  {strings.billedAmountLabel}
                </label>
                <input
                  type="number"
                  value={draftBill.billedAmount ?? ""}
                  onChange={(e) =>
                    setDraftBill({
                      ...draftBill,
                      billedAmount: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs text-[var(--text)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text)]">
                  {strings.currReadingBilledLabel}
                </label>
                <input
                  type="number"
                  value={draftBill.currentReadingBilled ?? ""}
                  onChange={(e) =>
                    setDraftBill({
                      ...draftBill,
                      currentReadingBilled:
                        e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs text-[var(--text)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text)]">
                  {strings.meterReadingActualLabel}
                </label>
                <input
                  type="number"
                  value={draftMeter.meterReadingActual ?? ""}
                  onChange={(e) =>
                    setDraftMeter({
                      ...draftMeter,
                      meterReadingActual:
                        e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs text-[var(--text)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text)]">
                  Meter Photo Date
                </label>
                <input
                  type="date"
                  value={draftMeter.meterPhotoDate ?? ""}
                  onChange={(e) =>
                    setDraftMeter({ ...draftMeter, meterPhotoDate: e.target.value })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs text-[var(--text)]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                disabled={loading}
                onClick={confirmAndRunAudit}
                className="bw-pill-btn"
              >
                {loading ? strings.auditingBtn : strings.confirmBtn}
              </button>
            </div>
          </section>
        )}

        {/* Results */}
        {report && auditedBill && (
          <div className="space-y-6">
            <EvidenceCard
              report={report}
              bill={auditedBill}
              lang={lang}
              strings={strings}
              onOpenExport={() => setExportOpen(true)}
            />

            <WaterfallChart report={report} bill={auditedBill} strings={strings} />

            <ApplianceSliders
              utilityType={report.utilityType}
              billedUnits={auditedBill.billedUnits ?? 0}
              previousAvgUnits={report.whyItRose.priorAvgUnits}
              strings={strings}
            />

            <p className="bw-card px-5 py-3.5 text-[11px] text-[var(--muted)]">
              <strong className="text-[var(--text)]">{strings.disclaimerLabel}:</strong>{" "}
              {report.disclaimer} Files are processed only for this audit and not stored;
              personal details are masked in exports.
            </p>

            <ExportModal
              open={exportOpen}
              onClose={() => setExportOpen(false)}
              report={report}
              bill={auditedBill}
              complaintDraft={complaintDraft}
              strings={strings}
            />
          </div>
        )}
      </main>
    </div>
  );
}
