"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import "../sections/announcement-bar-and/style.css";
import "../sections/demos-and-tutorials-that/style.css";
import "../sections/how-agents-create-and-update/style.css";
import "../sections/revenue-and-adoption/style.css";
import "../sections/product-demo-formats/style.css";
import "../sections/demo-creation-toolkit/style.css";
import "../sections/integrations-and-ai/style.css";
import "../sections/customer-testimonials/style.css";
import "../sections/latest-blog-articles/style.css";
import "../sections/footer/style.css";

import ApplianceSliders from "../components/ApplianceSliders";
import CameraScanner, {
  type AttachmentKind,
  type UploadedAttachment,
} from "../components/CameraScanner";
import EvidenceCard from "../components/EvidenceCard";
import ExportModal from "../components/ExportModal";
import WaterfallChart from "../components/WaterfallChart";

const AnnouncementBarAnd = dynamic(() => import("../sections/announcement-bar-and/App.jsx"), { ssr: false });
const DemosAndTutorialsThat = dynamic(() => import("../sections/demos-and-tutorials-that/App.jsx"), { ssr: false });
const HowAgentsCreateAndUpdate = dynamic(() => import("../sections/how-agents-create-and-update/App.jsx"), { ssr: false });
const RevenueAndAdoption = dynamic(() => import("../sections/revenue-and-adoption/App.jsx"), { ssr: false });
const ProductDemoFormats = dynamic(() => import("../sections/product-demo-formats/App.jsx"), { ssr: false });
const DemoCreationToolkit = dynamic(() => import("../sections/demo-creation-toolkit/App.jsx"), { ssr: false });
const IntegrationsAndAi = dynamic(() => import("../sections/integrations-and-ai/App.jsx"), { ssr: false });
const CustomerTestimonials = dynamic(() => import("../sections/customer-testimonials/App.jsx"), { ssr: false });
const LatestBlogArticles = dynamic(() => import("../sections/latest-blog-articles/App.jsx"), { ssr: false });
const Footer = dynamic(() => import("../sections/footer/App.jsx"), { ssr: false });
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
  if (tone === "red") return "border-rose-200 bg-rose-100 text-rose-800";
  if (tone === "green") return "border-emerald-200 bg-emerald-100 text-emerald-800";
  if (tone === "amber") return "border-amber-200 bg-amber-100 text-amber-900";
  return "border-slate-300 bg-slate-200 text-slate-800";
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

  const activeStep = report ? 3 : draftBill ? 2 : 1;

  function scrollToAudit(targetTab: "demo" | "upload") {
    setTab(targetTab);
    document.getElementById("audit")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div id="top" className="min-h-screen bg-slate-50">
      <div className="announcement-bar-and-root">
        <AnnouncementBarAnd
          lang={lang}
          onLangChange={(l: Lang) => handleLangSwitch(l)}
          onRunAudit={(t: "demo" | "upload") => scrollToAudit(t)}
        />
      </div>

      <div className="demos-and-tutorials-that-root">
        <DemosAndTutorialsThat
          lang={lang}
          onUploadClick={() => scrollToAudit("upload")}
          onDemoClick={() => scrollToAudit("demo")}
        />
      </div>

      <div className="audit-tool-root py-10">
      <main id="audit" className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        {/* Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3 shadow-2xs">
          {[
            { num: 1, label: "1. Select Demo or Scan Bill" },
            { num: 2, label: "2. Review Extracted Values" },
            { num: 3, label: "3. Honest Audit & Next Steps" },
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2 text-xs">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full font-bold ${
                  activeStep >= s.num
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {s.num}
              </span>
              <span
                className={
                  activeStep >= s.num
                    ? "font-semibold text-slate-900"
                    : "font-medium text-slate-400"
                }
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Input Panel */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab("demo")}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  tab === "demo"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {strings.demoTab} (6)
              </button>
              <button
                type="button"
                onClick={() => setTab("upload")}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  tab === "upload"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {strings.uploadTab}
              </button>
            </div>
            {loading && (
              <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <span className="h-2 w-2 animate-ping rounded-full bg-indigo-600" />
                {strings.auditingBtn}
              </span>
            )}
          </div>

          {tab === "demo" ? (
            <div className="mt-4 space-y-4">
              <p className="text-xs font-medium text-slate-600">
                {strings.selectPresetLabel}
              </p>
              <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
                {DEMO_SCENARIOS.map((sc) => {
                  const isSelected = selectedDemoId === sc.id && Boolean(report);
                  const unit = sc.utilityType === "electricity" ? "kWh" : "KL";
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      disabled={loading}
                      onClick={() => runDemo(sc)}
                      className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                        isSelected
                          ? "border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/30"
                          : "border-slate-200 bg-slate-50/60 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-white hover:shadow-sm"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${toneClass(
                              sc.badgeTone
                            )}`}
                          >
                            {sc.expectedVerdictLabel}
                          </span>
                          <span className="text-[11px] font-bold text-slate-500">
                            {sc.bill.billedUnits ?? "?"} {unit} • ₹
                            {sc.bill.billedAmount?.toLocaleString("en-IN") ?? "?"}
                          </span>
                        </div>
                        <h3 className="mt-2.5 text-sm font-bold text-slate-900">
                          {sc.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {sc.description}
                        </p>
                      </div>
                      <span className="mt-3.5 inline-flex items-center text-xs font-bold text-indigo-600">
                        {strings.runAuditBtn} →
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Utility
                  </label>
                  <select
                    value={utilityType}
                    onChange={(e) => setUtilityType(e.target.value as UtilityKind)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                  >
                    <option value="electricity">{strings.utilityElectricity}</option>
                    <option value="water">{strings.utilityWater}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {strings.districtLabel}
                  </label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {strings.pinCodeLabel}
                  </label>
                  <input
                    type="text"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium"
                  />
                </div>
              </div>

              <CameraScanner
                strings={strings}
                attachments={attachments}
                onChange={handleAttachmentChange}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-slate-500">
                  🔒 Privacy: Files are processed only for this audit and are not stored.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={openManualEntry}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Enter Values Manually
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={runUploadExtract}
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60"
                  >
                    {loading ? strings.auditingBtn : "Scan & Review Values"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              {errorMsg}
            </div>
          )}
        </section>

        {/* Task 8: Extracted Values Review Step */}
        {draftBill && draftMeter && (
          <section className="rounded-2xl border border-amber-300 bg-amber-50/80 p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {strings.confirmHeading}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">{strings.confirmSub}</p>
              </div>
              {ocrConfidence !== null && (
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-900 ring-1 ring-amber-300">
                  OCR Confidence: {Math.round(ocrConfidence * 100)}%
                </span>
              )}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Utility Board
                </label>
                <input
                  type="text"
                  value={draftBill.utilityBoard ?? ""}
                  onChange={(e) =>
                    setDraftBill({ ...draftBill, utilityBoard: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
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
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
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
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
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
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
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
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Meter Photo Date
                </label>
                <input
                  type="date"
                  value={draftMeter.meterPhotoDate ?? ""}
                  onChange={(e) =>
                    setDraftMeter({ ...draftMeter, meterPhotoDate: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                disabled={loading}
                onClick={confirmAndRunAudit}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                {strings.confirmBtn}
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

            <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11px] text-slate-500">
              <strong>{strings.disclaimerLabel}:</strong> {report.disclaimer} Files are
              processed only for this audit and not stored; personal details are masked in
              exports.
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

      <div className="how-agents-create-and-update-root">
        <HowAgentsCreateAndUpdate lang={lang} />
      </div>
      <div className="revenue-and-adoption-root">
        <RevenueAndAdoption lang={lang} />
      </div>
      <div className="product-demo-formats-root">
        <ProductDemoFormats lang={lang} />
      </div>
      <div className="demo-creation-toolkit-root">
        <DemoCreationToolkit lang={lang} />
      </div>
      <div className="integrations-and-ai-root">
        <IntegrationsAndAi lang={lang} />
      </div>
      <div className="customer-testimonials-root">
        <CustomerTestimonials lang={lang} />
      </div>
      <div className="latest-blog-articles-root">
        <LatestBlogArticles lang={lang} />
      </div>
      <div className="footer-root">
        <Footer lang={lang} onRunAudit={(t: "demo" | "upload") => scrollToAudit(t)} />
      </div>
    </div>
  );
}
