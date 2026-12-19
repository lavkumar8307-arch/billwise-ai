/**
 * app/api/v2/audit/route.ts
 * Clean layered audit endpoint:
 *  - Extraction (Gemini multimodal vision -> structured BillData + MeterData JSON)
 *  - Deterministic analysis (evaluateAudit -> 4-state verdict, calculateBill, checks, whyItRose)
 *  - Localized complaint/summary templates (en / te / hi)
 */


import { GoogleGenAI, Type, type Part, type Schema } from "@google/genai";
import {
  evaluateAudit,
  type BillData,
  type LangCode,
  type MeterData,
  type FullAuditReport,
} from "../../../../lib/verdictEngine";
import type { UtilityKind } from "../../../../lib/tariffs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface Attachment {
  kind: "bill" | "meter" | "prior_bill";
  mimeType: string;
  base64Data: string;
}

interface RequestPayload {
  mode: "synthetic" | "extract_and_audit" | "audit_only";
  lang: LangCode;
  bill?: BillData;
  meter?: MeterData;
  attachments?: Attachment[];
  userContext?: {
    utilityType?: UtilityKind;
    district?: string;
    pinCode?: string;
  };
  confirmed?: boolean;
}

const EXTRACTION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    detectedUtilityType: { type: Type.STRING, nullable: true },
    utilityBoard: { type: Type.STRING, nullable: true },
    consumerNo: { type: Type.STRING, nullable: true },
    consumerNameMasked: { type: Type.STRING, nullable: true },
    tariffCategory: { type: Type.STRING, nullable: true },
    billingMonth: { type: Type.STRING, nullable: true },
    billingDays: { type: Type.NUMBER, nullable: true },
    billReadingDate: { type: Type.STRING, nullable: true },
    dueDate: { type: Type.STRING, nullable: true },
    previousReading: { type: Type.NUMBER, nullable: true },
    currentReadingBilled: { type: Type.NUMBER, nullable: true },
    billedUnits: { type: Type.NUMBER, nullable: true },
    billedAmount: { type: Type.NUMBER, nullable: true },
    readingType: { type: Type.STRING, nullable: true },
    meterSerialOnBill: { type: Type.STRING, nullable: true },
    meterReadingActual: { type: Type.NUMBER, nullable: true },
    meterSerialPhysical: { type: Type.STRING, nullable: true },
    arrears: { type: Type.NUMBER, nullable: true },
    lateFee: { type: Type.NUMBER, nullable: true },
    confidenceScore: { type: Type.NUMBER },
    unreadableBill: { type: Type.BOOLEAN },
    photoBlurry: { type: Type.BOOLEAN },
  },
  required: ["confidenceScore", "unreadableBill", "photoBlurry"],
};

function maskName(name?: string | null): string | null {
  if (!name) return null;
  return name
    .trim()
    .split(/\s+/)
    .map((part) => (part.length > 1 ? `${part[0]}***` : part))
    .join(" ");
}

function buildComplaintDraft(report: FullAuditReport, bill: BillData, lang: LangCode): string {
  const board = report.tariff?.board_code ?? bill.utilityBoard ?? "Utility Department";
  const idLabel = report.utilityType === "water" ? "CAN" : "Consumer/USC No.";
  const reasonsText = report.reasons.map((r) => `- ${r}`).join("\n");

  if (lang === "te") {
    return [
      `విషయం: బిల్లింగ్ తేడాపై ఫిర్యాదు (${idLabel}: ${bill.consumerNo ?? "N/A"})`,
      `తేదీ: ${new Date().toISOString().slice(0, 10)}`,
      `విభాగం: ${board}, ${bill.district}`,
      ``,
      `గౌరవనీయులైన అధికారి గారికి,`,
      `నా ${bill.billingMonth} నెల బిల్లు ₹${bill.billedAmount ?? "N/A"} (${bill.billedUnits ?? "N/A"} ${report.unitLabel}) గా వచ్చింది. మా తనిఖీ ప్రకారం:`,
      reasonsText,
      ``,
      `దయచేసి మా మీటర్ రీడింగ్ మరియు టారిఫ్ గణనను సరిచూసి సవరించిన బిల్లు జారీ చేయగలరు.`,
      `ధన్యవాదాలు.`,
    ].join("\n");
  }

  if (lang === "hi") {
    return [
      `विषय: बिल त्रुटि की शिकायत (${idLabel}: ${bill.consumerNo ?? "N/A"})`,
      `दिनांक: ${new Date().toISOString().slice(0, 10)}`,
      `विभाग: ${board}, ${bill.district}`,
      ``,
      `महोदय/महोदया,`,
      `मेरे ${bill.billingMonth} माह के बिल में ₹${bill.billedAmount ?? "N/A"} (${bill.billedUnits ?? "N/A"} ${report.unitLabel}) दर्ज हैं। हमारी जांच के अनुसार:`,
      reasonsText,
      ``,
      `कृपया मीटर रीडिंग और टैरिफ गणना की जांच कर संशोधित बिल जारी करें।`,
      `धन्यवाद।`,
    ].join("\n");
  }

  return [
    `Subject: Request for Bill Verification & Correction (${idLabel}: ${bill.consumerNo ?? "N/A"})`,
    `Date: ${new Date().toISOString().slice(0, 10)}`,
    `To: The Assistant Engineer / Grievance Officer, ${board} (${bill.district})`,
    ``,
    `Dear Sir/Madam,`,
    `My ${report.utilityType} bill for ${bill.billingMonth} shows ₹${bill.billedAmount ?? "N/A"} for ${bill.billedUnits ?? "N/A"} ${report.unitLabel}. Based on a deterministic tariff & meter check:`,
    reasonsText,
    ``,
    `Expected amount under ${report.tariff?.name ?? "applicable tariff"}: ${
      report.expectedAmount !== null ? `₹${report.expectedAmount}` : "Pending verification"
    }.`,
    `Kindly verify the physical meter reading (photo attached) and issue a revised bill.`,
    ``,
    `Sincerely,`,
    `${bill.consumerNameMasked ?? "Consumer"} (${idLabel}: ${bill.consumerNo ?? "N/A"})`,
  ].join("\n");
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as RequestPayload;
    const lang: LangCode = body.lang === "te" || body.lang === "hi" ? body.lang : "en";

    if (body.mode === "extract_and_audit") {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      const rawModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
      const model =
        rawModel === "gemini-2.5-flash-lite" || rawModel === "gemini-2.5-flash"
          ? "gemini-3.5-flash-lite"
          : rawModel;
      if (!apiKey) {
        return Response.json(
          {
            ok: false,
            error: {
              message:
                "GEMINI_API_KEY is not configured. You can still enter values manually.",
            },
          },
          { status: 500 }
        );
      }

      const attachments = body.attachments ?? [];
      if (attachments.length === 0) {
        return Response.json(
          { ok: false, error: { message: "Please attach at least one bill image or PDF." } },
          { status: 400 }
        );
      }

      const ai = new GoogleGenAI({ apiKey });
      const parts: Part[] = [
        {
          text:
            "Extract utility bill and meter photo fields as JSON. Copy printed numbers only; never calculate totals. " +
            "Set detectedUtilityType to 'electricity' or 'water'. Set readingType to 'actual', 'estimated', 'locked', 'rna', or 'unknown'. " +
            "If text is unreadable or blurry, set unreadableBill or photoBlurry to true and confidenceScore < 0.6.",
        },
        ...attachments.map((att) => ({
          inlineData: { mimeType: att.mimeType, data: att.base64Data },
        })),
      ];

      const resp = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts }],
        config: {
          responseMimeType: "application/json",
          responseSchema: EXTRACTION_SCHEMA,
          temperature: 0,
        },
      });

      const rawText = resp.text ?? "{}";
      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const detectedType =
        parsed.detectedUtilityType === "water" || parsed.detectedUtilityType === "electricity"
          ? parsed.detectedUtilityType
          : null;

      const draftBill: BillData = {
        utilityType: body.userContext?.utilityType ?? detectedType ?? "electricity",
        detectedUtilityType: detectedType,
        utilityBoard: typeof parsed.utilityBoard === "string" ? parsed.utilityBoard : null,
        district: body.userContext?.district || "Hyderabad",
        pinCode: body.userContext?.pinCode || null,
        consumerNo: typeof parsed.consumerNo === "string" ? parsed.consumerNo : null,
        consumerNameMasked: maskName(
          typeof parsed.consumerNameMasked === "string" ? parsed.consumerNameMasked : null
        ),
        tariffCategory: typeof parsed.tariffCategory === "string" ? parsed.tariffCategory : null,
        billingMonth:
          typeof parsed.billingMonth === "string" && parsed.billingMonth
            ? parsed.billingMonth
            : new Date().toISOString().slice(0, 7),
        billingDays: typeof parsed.billingDays === "number" ? parsed.billingDays : 30,
        billReadingDate:
          typeof parsed.billReadingDate === "string" ? parsed.billReadingDate : null,
        dueDate: typeof parsed.dueDate === "string" ? parsed.dueDate : null,
        previousReading:
          typeof parsed.previousReading === "number" ? parsed.previousReading : null,
        currentReadingBilled:
          typeof parsed.currentReadingBilled === "number" ? parsed.currentReadingBilled : null,
        billedUnits: typeof parsed.billedUnits === "number" ? parsed.billedUnits : null,
        billedAmount: typeof parsed.billedAmount === "number" ? parsed.billedAmount : null,
        readingType:
          parsed.readingType === "actual" ||
          parsed.readingType === "estimated" ||
          parsed.readingType === "locked" ||
          parsed.readingType === "rna"
            ? parsed.readingType
            : "unknown",
        meterSerialOnBill:
          typeof parsed.meterSerialOnBill === "string" ? parsed.meterSerialOnBill : null,
        arrears: typeof parsed.arrears === "number" ? parsed.arrears : 0,
        lateFee: typeof parsed.lateFee === "number" ? parsed.lateFee : 0,
        previousBills: [],
        unreadableBill: Boolean(parsed.unreadableBill),
      };

      const draftMeter: MeterData = {
        meterReadingActual:
          typeof parsed.meterReadingActual === "number" ? parsed.meterReadingActual : null,
        meterPhotoDate: new Date().toISOString().slice(0, 10),
        meterSerialPhysical:
          typeof parsed.meterSerialPhysical === "string" ? parsed.meterSerialPhysical : null,
        photoBlurry: Boolean(parsed.photoBlurry),
      };

      return Response.json({
        ok: true,
        status: "needs_confirmation",
        confidenceScore:
          typeof parsed.confidenceScore === "number" ? parsed.confidenceScore : 0.7,
        draftBill,
        draftMeter,
      });
    }

    if (!body.bill) {
      return Response.json(
        { ok: false, error: { message: "Missing bill payload." } },
        { status: 400 }
      );
    }

    const report = evaluateAudit(body.bill, body.meter);
    const complaintDraft = buildComplaintDraft(report, body.bill, lang);

    return Response.json({
      ok: true,
      status: "audited",
      lang,
      report,
      bill: body.bill,
      meter: body.meter ?? { meterReadingActual: null },
      complaintDraft,
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        error: {
          message: err instanceof Error ? err.message : "Audit failed.",
        },
      },
      { status: 500 }
    );
  }
}
