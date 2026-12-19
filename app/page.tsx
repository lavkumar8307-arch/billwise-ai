"use client";

import { useState } from "react";
import ApplianceSliders from "../components/ApplianceSliders";
import CameraScanner, {
  type AttachmentKind,
  type UploadedAttachment,
} from "../components/CameraScanner";
import EvidenceCard from "../components/EvidenceCard";
import ExportModal from "../components/ExportModal";
import PreLoginHeader from "../components/PreLoginHeader";
import WaterfallChart from "../components/WaterfallChart";
import type { AuditInput, AuditResult, UtilityType } from "../lib/auditEngine";
import { getStrings, type Lang } from "../lib/i18n";
import type { ReportSynthesis } from "../lib/pdfGenerator";
import { SYNTHETIC_PRESETS } from "../lib/syntheticGenerator";

interface ApiAuditedResponse {
  ok: true;
  status: "audited";
  auditResult: AuditResult;
  normalizedInput: AuditInput;
  synthesis: ReportSynthesis;
}

interface ApiNeedsConfirmationResponse {
  ok: true;
  status: "needs_confirmation";
  confidenceScore: number;
  lowConfidenceFields: string[];
  validationErrors: string[];
  draftInput: Record<string, unknown>;
}

interface ApiErrorResponse {
  ok?: false;
  error?: { message?: string; details?: string[] };
}

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("en");
  const strings = getStrings(lang);

  const [tab, setTab] = useState<"demo" | "upload">("demo");
  const [selectedPresetId, setSelectedPresetId] = useState(SYNTHETIC_PRESETS[0].id);

  // Upload mode state
  const [attachments, setAttachments] = useState<
    Partial<Record<AttachmentKind, UploadedAttachment>>
  >({});
  const [utilityType, setUtilityType] = useState<UtilityType>("electricity");
  const [district, setDistrict] = useState("Hyderabad");
  const [pinCode, setPinCode] = useState("500081");

  // Confidence gate state
  const [pendingDraft, setPendingDraft] = useState<Record<string, unknown> | null>(null);
  const [pendingErrors, setPendingErrors] = useState<string[]>([]);
  const [lowFields, setLowFields] = useState<string[]>([]);

  // Audit result state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditResult | null>(null);
  const [normalizedInput, setNormalizedInput] = useState<AuditInput | null>(null);
  const [synthesis, setSynthesis] = useState<ReportSynthesis | null>(null);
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
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as
        | ApiAuditedResponse
        | ApiNeedsConfirmationResponse
        | ApiErrorResponse;

      if (!res.ok || !data || data.ok !== true) {
        const errData = data as ApiErrorResponse;
        const details = errData?.error?.details?.join("; ");
        throw new Error(
          details || errData?.error?.message || `Audit request failed (${res.status})`
        );
      }

      if (data.status === "needs_confirmation") {
        setPendingDraft(data.draftInput);
        setPendingErrors(data.validationErrors);
        setLowFields(data.lowConfidenceFields);
        setAudit(null);
        setNormalizedInput(null);
        setSynthesis(null);
      } else {
        setPendingDraft(null);
        setAudit(data.auditResult);
        setNormalizedInput(data.normalizedInput);
        setSynthesis(data.synthesis);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  function runSyntheticAudit(presetId: string) {
    const preset = SYNTHETIC_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(presetId);
    void callAuditApi({
      mode: "synthetic",
      lang,
      syntheticInput: preset.input,
    });
  }

  function runUploadAudit() {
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
      userContext: {
        utilityType,
        district,
        pinCode,
      },
    });
  }

  function confirmAndRunAudit() {
    if (!pendingDraft) return;
    void callAuditApi({
      mode: "audit_only",
      lang,
      extractedInput: pendingDraft,
      confirmed: true,
    });
  }

  function handleLangSwitch(newLang: Lang) {
    setLang(newLang);
    if (normalizedInput && audit) {
      void callAuditApi({
        mode: "audit_only",
        lang: newLang,
        extractedInput: normalizedInput,
        confirmed: true,
      });
    }
  }

  function updateDraftField(key: string, value: string | number | null) {
    setPendingDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  const prevAvgUnits =
    normalizedInput && normalizedInput.previousBills.length > 0
      ? normalizedInput.previousBills.reduce((s, b) => s + b.billedUnits, 0) /
        normalizedInput.previousBills.length
      : null;

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <PreLoginHeader lang={lang} onLangChange={handleLangSwitch} strings={strings} />

      <main className="mx-auto mt-6 max-w-6xl space-y-6 px-4 sm:px-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
            <button
              type="button"
              onClick={() => setTab("demo")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === "demo"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {strings.demoTab}
            </button>
            <button
              type="button"
              onClick={() => setTab("upload")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === "upload"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {strings.uploadTab}
            </button>
          </div>

          {tab === "demo" ? (
            <div className="mt-4 space-y-4">
              <p className="text-xs font-medium text-slate-600">
                {strings.selectPresetLabel}
              </p>
              <div className="grid gap-3 md:grid-cols-3">
                {SYNTHETIC_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={loading}
                    onClick={() => runSyntheticAudit(preset.id)}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                      selectedPresetId === preset.id && audit
                        ? "border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-500"
                        : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-white"
                    }`}
                  >
                    <div>
                      <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
                        {preset.badge}
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-slate-900">
                        {preset.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">{preset.description}</p>
                    </div>
                    <span className="mt-3 text-xs font-semibold text-indigo-600">
                      {loading && selectedPresetId === preset.id
                        ? strings.auditingBtn
                        : `${strings.runAuditBtn} →`}
                    </span>
                  </button>
                ))}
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
                    onChange={(e) => setUtilityType(e.target.value as UtilityType)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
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
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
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
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <CameraScanner
                strings={strings}
                attachments={attachments}
                onChange={handleAttachmentChange}
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={loading}
                  onClick={runUploadAudit}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60"
                >
                  {loading ? strings.auditingBtn : strings.runAuditBtn}
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              {errorMsg}
            </div>
          )}
        </section>

        {pendingDraft && (
          <section className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5">
            <h2 className="text-base font-bold text-slate-900">
              {strings.confirmHeading}
            </h2>
            <p className="mt-1 text-xs text-slate-600">{strings.confirmSub}</p>
            {pendingErrors.length > 0 && (
              <ul className="mt-2 list-disc pl-4 text-xs text-rose-700">
                {pendingErrors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            )}
            {lowFields.length > 0 && (
              <p className="mt-2 text-xs text-amber-800">
                Low-confidence fields: {lowFields.join(", ")}
              </p>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { key: "billedUnits", label: strings.billedUnitsLabel, num: true },
                { key: "billedAmount", label: strings.billedAmountLabel, num: true },
                { key: "billingMonth", label: strings.billingMonthLabel, num: false },
                { key: "previousReading", label: strings.prevReadingLabel, num: true },
                {
                  key: "currentReadingBilled",
                  label: strings.currReadingBilledLabel,
                  num: true,
                },
                {
                  key: "meterReadingActual",
                  label: strings.meterReadingActualLabel,
                  num: true,
                },
              ].map((f) => {
                const rawVal = pendingDraft[f.key];
                const displayVal =
                  rawVal === null || rawVal === undefined ? "" : String(rawVal);
                return (
                  <div key={f.key}>
                    <label className="block text-xs font-semibold text-slate-700">
                      {f.label}
                    </label>
                    <input
                      type={f.num ? "number" : "text"}
                      value={displayVal}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (f.num) {
                          updateDraftField(f.key, v === "" ? null : Number(v));
                        } else {
                          updateDraftField(f.key, v);
                        }
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                disabled={loading}
                onClick={confirmAndRunAudit}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
              >
                {loading ? strings.auditingBtn : strings.confirmBtn}
              </button>
            </div>
          </section>
        )}

        {audit && normalizedInput && synthesis && (
          <div className="space-y-6">
            <EvidenceCard
              audit={audit}
              input={normalizedInput}
              verdictSummary={synthesis.verdictSummary}
              escalationSteps={synthesis.escalationSteps}
              strings={strings}
              onOpenExport={() => setExportOpen(true)}
            />

            <WaterfallChart
              audit={audit}
              input={normalizedInput}
              strings={strings}
            />

            <ApplianceSliders
              utilityType={normalizedInput.utilityType}
              billedUnits={normalizedInput.billedUnits}
              previousAvgUnits={prevAvgUnits}
              strings={strings}
            />

            <p className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-[11px] text-slate-500">
              <strong>{strings.disclaimerLabel}:</strong> {synthesis.disclaimer}
            </p>

            <ExportModal
              open={exportOpen}
              onClose={() => setExportOpen(false)}
              audit={audit}
              input={normalizedInput}
              synthesis={synthesis}
              strings={strings}
            />
          </div>
        )}
      </main>
    </div>
  );
}
