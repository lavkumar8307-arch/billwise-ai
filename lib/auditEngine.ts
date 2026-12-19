/**
 * lib/auditEngine.ts
 * PS 4.6 "The Bill That Doubled" - deterministic audit engine.
 *
 * Rules of this file:
 *  - Pure TypeScript. ZERO AI calls. ZERO LLM arithmetic.
 *  - All money is handled in integer paise internally (see toPaise / fromPaise).
 *  - No tariff rate is hardcoded. Every rate comes from rules/*.json.
 *  - If a required rate / percentage / cliffBehavior.type / allowlist is
 *    null or empty, the dependent check is "unconfirmed", arithmetic on that
 *    component is skipped, and the placeholderTag is attached.
 *
 * NOTE: requires "resolveJsonModule": true in tsconfig.json.
 */

import electricityRulesJson from "../rules/telangana_tgerc_fy26_27.json";
import waterRulesJson from "../rules/telangana_hmwssb_water.json";
import districtsJson from "../rules/districts.json";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type UtilityType = "electricity" | "water";
export type CheckStatus = "pass" | "flag" | "unconfirmed";
export type ConfirmStatus = "confirmed" | "unconfirmed";
export type Season = "summer" | "monsoon" | "winter";
export type DomainStatus = "safe" | "unsafe" | "unconfirmed";

export type AuditVerdict =
  | "billing_error"
  | "legitimate_cliff"
  | "verified_accurate"
  | "suspicious_spike"
  | "unconfirmed";

export interface PreviousBill {
  billingMonth: string; // "YYYY-MM"
  billedUnits: number;
  billedAmount: number; // INR
}

export interface AuditInput {
  utilityType: UtilityType;
  utilityBoard: string | null; // TGSPDCL | TGNPDCL | HMWSSB | municipal name
  district: string;
  pinCode: string;
  consumerNo: string | null;
  meterSerial: string | null;
  meterSerialOnBill?: string | null; // serial printed on bill
  meterSerialPhysical?: string | null; // serial read from the physical meter photo
  previousReading: number | null;
  currentReadingBilled: number | null;
  meterReadingActual: number | null;
  billedUnits: number; // kWh for electricity, KL for water
  isEstimated: boolean;
  billedAmount: number; // INR
  billingMonth: string; // "YYYY-MM"
  paymentLinks: string[];
  confidenceScore: number;
  previousBills: PreviousBill[]; // 0-3 entries
  // Optional eligibility metadata (user/bill supplied, never inferred by AI)
  gruhaJyothiRegistered?: boolean;
  freeWaterSchemeRegistered?: boolean;
  surchargesOnBill?: { fppca?: number; trueUp?: number; lateFee?: number };
}

export interface SlabBreakdownItem {
  slabId: string;
  label: string;
  unitsInSlab: number;
  ratePerUnit: number | null;
  amount: number | null; // INR, null when rate unconfirmed
  status: ConfirmStatus;
}

export interface CheckResult {
  checkId: string;
  title: string;
  status: CheckStatus;
  message: string;
  details: Record<string, string | number | boolean | null>;
  ruleSource: string;
  ruleEffectiveDate: string | null;
  placeholderTag: string | null;
}

export interface DomainCheckResult {
  link: string;
  hostname: string | null;
  status: DomainStatus;
  message: string;
  placeholderTag: string | null;
}

export interface DistrictRoutingResult {
  districtName: string;
  matched: boolean;
  utilityBoard: string | null;
  waterAuthority: string;
  cgrfForum: string;
  pinPrefixMatch: boolean | null;
  samplePinPrefixes: string[];
  officialDomainAllowlist: string[];
  placeholderTag: string;
  note: string;
}

export interface ExpectedBillResult {
  expectedAmount: number | null;
  breakdown: SlabBreakdownItem[];
  status: ConfirmStatus;
  missing: string[];
  placeholderTag: string | null;
}

export interface SourceCitation {
  checkId: string;
  sourceName: string;
  sourceUrl: string;
  effectiveDate: string | null;
  verificationStatus: string;
}

export interface AuditResult {
  utilityType: UtilityType;
  routing: DistrictRoutingResult;
  expected: ExpectedBillResult;
  checks: {
    slabRecalculation: CheckResult;
    meterMismatch: CheckResult;
    slabCliff: CheckResult;
    subsidyAndSurcharges: CheckResult;
    historicalAnomaly: CheckResult;
  };
  domainChecks: DomainCheckResult[];
  domainOverallStatus: DomainStatus;
  billedAmount: number;
  expectedAmount: number | null;
  varianceRupees: number | null;
  variancePercent: number | null;
  verdict: AuditVerdict;
  verdictReason: string;
  sourceCitations: SourceCitation[];
  placeholderTag: string;
  disclaimer: string;
}

/* ------------------------------------------------------------------ */
/* Loose rule shapes (JSON is loaded as data; every field may be null) */
/* ------------------------------------------------------------------ */

interface ElectricitySlabRule {
  slabId: string;
  label: string;
  minUnits: number | null;
  maxUnits: number | null;
  ratePerUnit: number | null;
}

interface WaterSlabRule {
  slabId: string;
  label: string;
  minKL: number | null;
  maxKL: number | null;
  ratePerKL: number | null;
}

interface ElectricityRules {
  sourceName: string;
  sourceUrl: string;
  effectiveDate: string | null;
  verificationStatus: string;
  disclaimer: string;
  placeholderTag: string;
  domesticLtISlabs: {
    cliffBehavior: { type: string | null };
    slabs: ElectricitySlabRule[];
  };
  fixedCharges: { applicable: boolean | null; amount: number | null };
  customerCharges: { applicable: boolean | null; amount: number | null };
  dutyPerUnit: { applicable: boolean | null; amount: number | null };
  subsidyRules: Array<{
    schemeId: string;
    consumptionCeilingUnits: number | null;
    eligibilityNotes: string;
    sourceName: string;
    sourceUrl: string;
    effectiveDate: string | null;
    verificationStatus: string;
  }>;
  surchargeRules: Array<{
    surchargeId: string;
    name: string;
    applicable: boolean | null;
    ratePerUnit: number | null;
    verificationStatus: string;
  }>;
}

interface WaterRules {
  sourceName: string;
  sourceUrl: string;
  effectiveDate: string | null;
  verificationStatus: string;
  disclaimer: string;
  placeholderTag: string;
  domesticVolumetricSlabs: {
    cliffBehavior: { type: string | null };
    slabs: WaterSlabRule[];
  };
  sewerageCessPercent: { value: number | null };
  rebateRules: Array<{
    schemeId: string;
    freeLimitKL: number | null;
    eligibilityNotes: string;
    sourceName: string;
    sourceUrl: string;
    effectiveDate: string | null;
    verificationStatus: string;
  }>;
  minimumCharges: {
    applicable: boolean | null;
    metered: { amount: number | null };
  };
  fallbackNotes: { nonGhmcMunicipalities: string };
}

interface DistrictEntry {
  districtName: string;
  utilityBoard: string | null;
  waterAuthority: string;
  cgrfForum: string;
  samplePinPrefixes: string[];
  officialDomainAllowlist: string[];
  mappingStatus: string;
}

interface DistrictRules {
  sourceName: string;
  sourceUrl: string;
  effectiveDate: string | null;
  verificationStatus: string;
  disclaimer: string;
  placeholderTag: string;
  officialDomainAllowlist: string[];
  districts: DistrictEntry[];
  fallback: {
    unknownDistrict: {
      utilityBoard: string | null;
      waterAuthority: string;
      cgrfForum: string;
    };
    tag: string;
  };
}

const ELEC = electricityRulesJson as unknown as ElectricityRules;
const WATER = waterRulesJson as unknown as WaterRules;
const DISTRICTS = districtsJson as unknown as DistrictRules;

export const PLACEHOLDER_TAG =
  "UNVERIFIED_PLACEHOLDER — verify against official order";

export const ENGINE_DISCLAIMER =
  "Preliminary audit only. This is not an official determination. Rule data is sample/simulated and any value tagged " +
  PLACEHOLDER_TAG +
  " is unconfirmed. Verify against the official tariff order and your utility before taking action.";

/* ------------------------------------------------------------------ */
/* Deterministic money helpers (integer paise, no float drift)         */
/* ------------------------------------------------------------------ */

/** Round to 2 decimals using the explicit helper required by the contract. */
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** Rupees -> integer paise. */
export function toPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/** Integer paise -> rupees (2 decimals). */
export function fromPaise(paise: number): number {
  return Math.round(paise) / 100;
}

/** Units * rate, computed in paise: rate is converted to paise first. */
function chargePaise(units: number, ratePerUnit: number): number {
  return Math.round(units * toPaise(ratePerUnit));
}

function isNum(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

function norm(s: string | null | undefined): string {
  return (s ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function ruleMeta(utilityType: UtilityType): {
  sourceName: string;
  sourceUrl: string;
  effectiveDate: string | null;
  verificationStatus: string;
} {
  const r = utilityType === "electricity" ? ELEC : WATER;
  return {
    sourceName: r.sourceName,
    sourceUrl: r.sourceUrl,
    effectiveDate: r.effectiveDate,
    verificationStatus: r.verificationStatus,
  };
}

function makeCheck(
  utilityType: UtilityType,
  checkId: string,
  title: string,
  status: CheckStatus,
  message: string,
  details: Record<string, string | number | boolean | null>
): CheckResult {
  const meta = ruleMeta(utilityType);
  return {
    checkId,
    title,
    status,
    message,
    details,
    ruleSource: meta.sourceName,
    ruleEffectiveDate: meta.effectiveDate,
    placeholderTag:
      status === "unconfirmed" ||
      meta.verificationStatus.includes("UNVERIFIED_PLACEHOLDER")
        ? PLACEHOLDER_TAG
        : null,
  };
}

function monthOf(billingMonth: string): number | null {
  const m = /^(\d{4})-(\d{2})$/.exec(billingMonth);
  if (!m) return null;
  const mm = Number(m[2]);
  return mm >= 1 && mm <= 12 ? mm : null;
}

/** Hyderabad-region seasons: summer Mar-Jun, monsoon Jul-Oct, winter Nov-Feb. */
export function seasonOf(billingMonth: string): Season | null {
  const m = monthOf(billingMonth);
  if (m === null) return null;
  if (m >= 3 && m <= 6) return "summer";
  if (m >= 7 && m <= 10) return "monsoon";
  return "winter";
}

/* ------------------------------------------------------------------ */
/* 2. District routing                                                 */
/* ------------------------------------------------------------------ */

export function resolveDistrictRouting(
  district: string,
  pinCode: string,
  utilityType: UtilityType
): DistrictRoutingResult {
  const key = norm(district);
  const entry = DISTRICTS.districts.find((d) => norm(d.districtName) === key);

  if (!entry) {
    const fb = DISTRICTS.fallback.unknownDistrict;
    return {
      districtName: district,
      matched: false,
      utilityBoard: fb.utilityBoard,
      waterAuthority: fb.waterAuthority,
      cgrfForum: fb.cgrfForum,
      pinPrefixMatch: null,
      samplePinPrefixes: [],
      officialDomainAllowlist: DISTRICTS.officialDomainAllowlist,
      placeholderTag: DISTRICTS.fallback.tag || PLACEHOLDER_TAG,
      note:
        "District not found in rules/districts.json. Ask the user to confirm the " +
        (utilityType === "electricity" ? "DISCOM" : "water authority") +
        " printed on the bill.",
    };
  }

  const pin = (pinCode ?? "").trim();
  const pinPrefixMatch =
    /^\d{6}$/.test(pin) && entry.samplePinPrefixes.length > 0
      ? entry.samplePinPrefixes.some((p) => pin.startsWith(p))
      : null;

  const allowlist =
    entry.officialDomainAllowlist.length > 0
      ? entry.officialDomainAllowlist
      : DISTRICTS.officialDomainAllowlist;

  return {
    districtName: entry.districtName,
    matched: true,
    utilityBoard: entry.utilityBoard,
    waterAuthority: entry.waterAuthority,
    cgrfForum: entry.cgrfForum,
    pinPrefixMatch,
    samplePinPrefixes: entry.samplePinPrefixes,
    officialDomainAllowlist: allowlist,
    placeholderTag: entry.mappingStatus.includes("UNVERIFIED_PLACEHOLDER")
      ? PLACEHOLDER_TAG
      : "",
    note:
      pinPrefixMatch === false
        ? "PIN code prefix does not match the sample prefixes for this district. Confirm the district and PIN."
        : "District mapping is a prototype placeholder; confirm against the bill.",
  };
}

/* ------------------------------------------------------------------ */
/* 3. Expected bill calculation                                        */
/* ------------------------------------------------------------------ */

function emptyExpected(missing: string[]): ExpectedBillResult {
  return {
    expectedAmount: null,
    breakdown: [],
    status: "unconfirmed",
    missing,
    placeholderTag: PLACEHOLDER_TAG,
  };
}

/** Allocates `units` across slabs. telescopic = incremental; otherwise all units at the matching slab rate. */
function allocateElectricity(
  units: number,
  slabs: ElectricitySlabRule[],
  cliffType: string
): { items: SlabBreakdownItem[]; totalPaise: number } | null {
  const items: SlabBreakdownItem[] = [];
  let totalPaise = 0;

  if (cliffType === "TELESCOPIC_INCREMENTAL") {
    let remaining = units;
    for (const s of slabs) {
      if (!isNum(s.ratePerUnit) || !isNum(s.minUnits)) return null;
      // slab width: from (minUnits-1 or 0) to maxUnits
      const lower = s.minUnits === 0 ? 0 : s.minUnits - 1;
      const width = s.maxUnits === null ? Infinity : s.maxUnits - lower;
      const used = Math.max(0, Math.min(remaining, width));
      const paise = chargePaise(used, s.ratePerUnit);
      items.push({
        slabId: s.slabId,
        label: s.label,
        unitsInSlab: used,
        ratePerUnit: s.ratePerUnit,
        amount: fromPaise(paise),
        status: "confirmed",
      });
      totalPaise += paise;
      remaining -= used;
      if (remaining <= 0) break;
    }
    return { items, totalPaise };
  }

  if (cliffType === "NON_TELESCOPIC_ALL_UNITS_AT_SLAB_RATE") {
    const match = slabs.find(
      (s) =>
        isNum(s.minUnits) &&
        units >= s.minUnits &&
        (s.maxUnits === null || units <= s.maxUnits)
    );
    if (!match || !isNum(match.ratePerUnit)) return null;
    const paise = chargePaise(units, match.ratePerUnit);
    items.push({
      slabId: match.slabId,
      label: match.label,
      unitsInSlab: units,
      ratePerUnit: match.ratePerUnit,
      amount: fromPaise(paise),
      status: "confirmed",
    });
    return { items, totalPaise: paise };
  }

  return null;
}

function allocateWater(
  kl: number,
  slabs: WaterSlabRule[],
  cliffType: string
): { items: SlabBreakdownItem[]; totalPaise: number } | null {
  const items: SlabBreakdownItem[] = [];
  let totalPaise = 0;

  if (cliffType === "FLAT_RATE_PER_KL") {
    const s = slabs[0];
    if (!s || !isNum(s.ratePerKL)) return null;
    const paise = chargePaise(kl, s.ratePerKL);
    items.push({
      slabId: s.slabId,
      label: s.label,
      unitsInSlab: kl,
      ratePerUnit: s.ratePerKL,
      amount: fromPaise(paise),
      status: "confirmed",
    });
    return { items, totalPaise: paise };
  }

  if (cliffType === "TELESCOPIC_INCREMENTAL") {
    let remaining = kl;
    for (const s of slabs) {
      if (!isNum(s.ratePerKL) || !isNum(s.minKL)) return null;
      const width = s.maxKL === null ? Infinity : s.maxKL - s.minKL;
      const used = Math.max(0, Math.min(remaining, width));
      const paise = chargePaise(used, s.ratePerKL);
      items.push({
        slabId: s.slabId,
        label: s.label,
        unitsInSlab: used,
        ratePerUnit: s.ratePerKL,
        amount: fromPaise(paise),
        status: "confirmed",
      });
      totalPaise += paise;
      remaining -= used;
      if (remaining <= 0) break;
    }
    return { items, totalPaise };
  }

  if (cliffType === "NON_TELESCOPIC_ALL_UNITS_AT_SLAB_RATE") {
    const match = slabs.find(
      (s) =>
        isNum(s.minKL) && kl >= s.minKL && (s.maxKL === null || kl <= s.maxKL)
    );
    if (!match || !isNum(match.ratePerKL)) return null;
    const paise = chargePaise(kl, match.ratePerKL);
    items.push({
      slabId: match.slabId,
      label: match.label,
      unitsInSlab: kl,
      ratePerUnit: match.ratePerKL,
      amount: fromPaise(paise),
      status: "confirmed",
    });
    return { items, totalPaise: paise };
  }

  return null;
}

export function calculateExpectedBill(input: AuditInput): ExpectedBillResult {
  if (!isNum(input.billedUnits) || input.billedUnits < 0) {
    return emptyExpected(["billedUnits (invalid or missing)"]);
  }

  if (input.utilityType === "electricity") {
    const routing = resolveDistrictRouting(
      input.district,
      input.pinCode,
      "electricity"
    );
    const board = (input.utilityBoard ?? routing.utilityBoard ?? "").toUpperCase();
    if (board !== "TGSPDCL" && board !== "TGNPDCL") {
      return emptyExpected(["utilityBoard (not TGSPDCL/TGNPDCL)"]);
    }

    const cliffType = ELEC.domesticLtISlabs.cliffBehavior.type;
    const missing: string[] = [];
    if (cliffType === null) missing.push("cliffBehavior.type");
    for (const s of ELEC.domesticLtISlabs.slabs) {
      if (!isNum(s.ratePerUnit)) missing.push(`${s.slabId}.ratePerUnit`);
    }
    if (ELEC.fixedCharges.applicable === null) missing.push("fixedCharges.applicable");
    if (ELEC.customerCharges.applicable === null) missing.push("customerCharges.applicable");
    if (ELEC.dutyPerUnit.applicable === null) missing.push("dutyPerUnit.applicable");
    if (ELEC.fixedCharges.applicable === true && !isNum(ELEC.fixedCharges.amount))
      missing.push("fixedCharges.amount");
    if (ELEC.customerCharges.applicable === true && !isNum(ELEC.customerCharges.amount))
      missing.push("customerCharges.amount");
    if (ELEC.dutyPerUnit.applicable === true && !isNum(ELEC.dutyPerUnit.amount))
      missing.push("dutyPerUnit.amount");

    if (missing.length > 0 || cliffType === null) {
      // Controlled fallback: skip arithmetic entirely.
      const breakdown: SlabBreakdownItem[] = ELEC.domesticLtISlabs.slabs.map((s) => ({
        slabId: s.slabId,
        label: s.label,
        unitsInSlab: 0,
        ratePerUnit: s.ratePerUnit,
        amount: null,
        status: "unconfirmed",
      }));
      return {
        expectedAmount: null,
        breakdown,
        status: "unconfirmed",
        missing,
        placeholderTag: PLACEHOLDER_TAG,
      };
    }

    const alloc = allocateElectricity(
      input.billedUnits,
      ELEC.domesticLtISlabs.slabs,
      cliffType
    );
    if (!alloc) return emptyExpected(["slab allocation (unsupported cliffBehavior.type or bad slabs)"]);

    let totalPaise = alloc.totalPaise;
    const items = [...alloc.items];

    if (ELEC.fixedCharges.applicable === true && isNum(ELEC.fixedCharges.amount)) {
      const p = toPaise(ELEC.fixedCharges.amount);
      totalPaise += p;
      items.push({ slabId: "FIXED", label: "Fixed charges", unitsInSlab: 0, ratePerUnit: null, amount: fromPaise(p), status: "confirmed" });
    }
    if (ELEC.customerCharges.applicable === true && isNum(ELEC.customerCharges.amount)) {
      const p = toPaise(ELEC.customerCharges.amount);
      totalPaise += p;
      items.push({ slabId: "CUSTOMER", label: "Customer charges", unitsInSlab: 0, ratePerUnit: null, amount: fromPaise(p), status: "confirmed" });
    }
    if (ELEC.dutyPerUnit.applicable === true && isNum(ELEC.dutyPerUnit.amount)) {
      const p = chargePaise(input.billedUnits, ELEC.dutyPerUnit.amount);
      totalPaise += p;
      items.push({ slabId: "DUTY", label: "Electricity duty", unitsInSlab: input.billedUnits, ratePerUnit: ELEC.dutyPerUnit.amount, amount: fromPaise(p), status: "confirmed" });
    }

    return {
      expectedAmount: fromPaise(totalPaise),
      breakdown: items,
      status: "confirmed",
      missing: [],
      placeholderTag: ELEC.verificationStatus.includes("UNVERIFIED_PLACEHOLDER")
        ? PLACEHOLDER_TAG
        : null,
    };
  }

  // Water
  const routing = resolveDistrictRouting(input.district, input.pinCode, "water");
  const authority = (input.utilityBoard ?? routing.waterAuthority ?? "").toUpperCase();
  if (authority !== "HMWSSB") {
    // Non-HMWSSB (municipal / partial / unknown): no tariff loaded.
    return {
      expectedAmount: null,
      breakdown: [],
      status: "unconfirmed",
      missing: ["municipal tariff not loaded"],
      placeholderTag: PLACEHOLDER_TAG,
    };
  }

  const cliffType = WATER.domesticVolumetricSlabs.cliffBehavior.type;
  const missing: string[] = [];
  if (cliffType === null) missing.push("cliffBehavior.type");
  for (const s of WATER.domesticVolumetricSlabs.slabs) {
    if (!isNum(s.ratePerKL)) missing.push(`${s.slabId}.ratePerKL`);
    if (cliffType !== "FLAT_RATE_PER_KL" && !isNum(s.minKL)) missing.push(`${s.slabId}.minKL`);
  }
  if (!isNum(WATER.sewerageCessPercent.value)) missing.push("sewerageCessPercent.value");

  if (missing.length > 0 || cliffType === null) {
    const breakdown: SlabBreakdownItem[] = WATER.domesticVolumetricSlabs.slabs.map((s) => ({
      slabId: s.slabId,
      label: s.label,
      unitsInSlab: 0,
      ratePerUnit: s.ratePerKL,
      amount: null,
      status: "unconfirmed",
    }));
    return {
      expectedAmount: null,
      breakdown,
      status: "unconfirmed",
      missing,
      placeholderTag: PLACEHOLDER_TAG,
    };
  }

  const alloc = allocateWater(input.billedUnits, WATER.domesticVolumetricSlabs.slabs, cliffType);
  if (!alloc) return emptyExpected(["slab allocation (unsupported cliffBehavior.type or bad slabs)"]);

  let totalPaise = alloc.totalPaise;
  const items = [...alloc.items];

  const cess = WATER.sewerageCessPercent.value as number;
  // cess in basis points of the water charge, integer math: paise * (percent*100) / 10000
  const cessPaise = Math.round((alloc.totalPaise * Math.round(cess * 100)) / 10000);
  totalPaise += cessPaise;
  items.push({ slabId: "SEWERAGE_CESS", label: `Sewerage cess (${cess}%)`, unitsInSlab: 0, ratePerUnit: null, amount: fromPaise(cessPaise), status: "confirmed" });

  if (WATER.minimumCharges.applicable === true && isNum(WATER.minimumCharges.metered.amount)) {
    const minP = toPaise(WATER.minimumCharges.metered.amount);
    if (totalPaise < minP) {
      items.push({ slabId: "MIN_TOP_UP", label: "Minimum charge top-up", unitsInSlab: 0, ratePerUnit: null, amount: fromPaise(minP - totalPaise), status: "confirmed" });
      totalPaise = minP;
    }
  }

  return {
    expectedAmount: fromPaise(totalPaise),
    breakdown: items,
    status: "confirmed",
    missing: [],
    placeholderTag: WATER.verificationStatus.includes("UNVERIFIED_PLACEHOLDER")
      ? PLACEHOLDER_TAG
      : null,
  };
}

/* ------------------------------------------------------------------ */
/* 4. Meter mismatch                                                   */
/* ------------------------------------------------------------------ */

export function evaluateMeterMismatch(input: AuditInput): CheckResult {
  const flags: string[] = [];
  const details: Record<string, string | number | boolean | null> = {
    previousReading: input.previousReading,
    currentReadingBilled: input.currentReadingBilled,
    meterReadingActual: input.meterReadingActual,
    billedUnits: input.billedUnits,
    isEstimated: input.isEstimated,
    impliedUnits: null,
    actualVsBilledReadingDiff: null,
    unitsDiff: null,
  };

  if (input.isEstimated) {
    flags.push("Bill is based on an estimated reading, not an actual meter read.");
  }

  if (isNum(input.currentReadingBilled) && isNum(input.previousReading)) {
    const implied = round2(input.currentReadingBilled - input.previousReading);
    details.impliedUnits = implied;
    const diff = round2(Math.abs(input.billedUnits - implied));
    details.unitsDiff = diff;
    if (implied < 0) {
      flags.push("Current billed reading is lower than the previous reading.");
    } else if (diff > 0.5) {
      flags.push(
        `Billed units (${input.billedUnits}) do not match reading difference (${implied}).`
      );
    }
  }

  if (isNum(input.meterReadingActual) && isNum(input.currentReadingBilled)) {
    const d = round2(input.currentReadingBilled - input.meterReadingActual);
    details.actualVsBilledReadingDiff = d;
    if (Math.abs(d) > 0.5) {
      flags.push(
        `Billed reading differs from the physical meter reading by ${round2(Math.abs(d))}.`
      );
    }
  }

  const billSerial = norm(input.meterSerialOnBill ?? input.meterSerial);
  const physSerial = norm(input.meterSerialPhysical);
  details.serialOnBill = input.meterSerialOnBill ?? input.meterSerial ?? null;
  details.serialPhysical = input.meterSerialPhysical ?? null;
  if (billSerial && physSerial && billSerial !== physSerial) {
    flags.push("Meter serial on the bill does not match the physical meter serial.");
  }

  const comparable =
    (isNum(input.currentReadingBilled) && isNum(input.previousReading)) ||
    (isNum(input.meterReadingActual) && isNum(input.currentReadingBilled)) ||
    (billSerial !== "" && physSerial !== "");

  if (flags.length > 0) {
    return makeCheck(input.utilityType, "CHECK_2_METER", "Meter vs bill / serial", "flag", flags.join(" "), details);
  }
  if (!comparable) {
    return makeCheck(
      input.utilityType,
      "CHECK_2_METER",
      "Meter vs bill / serial",
      "unconfirmed",
      "Not enough reading or serial data to compare.",
      details
    );
  }
  return makeCheck(input.utilityType, "CHECK_2_METER", "Meter vs bill / serial", "pass", "Readings, units and serial are consistent.", details);
}

/* ------------------------------------------------------------------ */
/* 5. Slab cliff                                                       */
/* ------------------------------------------------------------------ */

function thresholdsFor(utilityType: UtilityType): number[] {
  // Structural thresholds from the contract (100/200 kWh, 20 KL). These are
  // boundaries, not tariff rates.
  return utilityType === "electricity" ? [100, 200] : [20];
}

export function detectSlabCliff(input: AuditInput): CheckResult {
  const thresholds = thresholdsFor(input.utilityType);
  const unitLabel = input.utilityType === "electricity" ? "kWh" : "KL";
  const cliffType =
    input.utilityType === "electricity"
      ? ELEC.domesticLtISlabs.cliffBehavior.type
      : WATER.domesticVolumetricSlabs.cliffBehavior.type;

  const prevUnits = input.previousBills.map((b) => b.billedUnits).filter(isNum);
  const details: Record<string, string | number | boolean | null> = {
    billedUnits: input.billedUnits,
    previousBillCount: prevUnits.length,
    cliffBehaviorType: cliffType,
    crossedThreshold: null,
  };

  if (prevUnits.length === 0) {
    return makeCheck(
      input.utilityType,
      "CHECK_3_CLIFF",
      "Slab-cliff jump",
      "unconfirmed",
      "No previous bills supplied, so a threshold crossing cannot be assessed.",
      details
    );
  }

  const lastUnits = prevUnits[0]; // previousBills[0] is the most recent
  let crossed: number | null = null;
  for (const t of thresholds) {
    if (lastUnits <= t && input.billedUnits > t) {
      crossed = t;
      break;
    }
  }
  details.crossedThreshold = crossed;
  details.lastBillUnits = lastUnits;

  if (crossed === null) {
    return makeCheck(
      input.utilityType,
      "CHECK_3_CLIFF",
      "Slab-cliff jump",
      "pass",
      `Consumption did not cross a ${thresholds.join("/")} ${unitLabel} threshold compared with the last bill.`,
      details
    );
  }

  if (cliffType === null) {
    return makeCheck(
      input.utilityType,
      "CHECK_3_CLIFF",
      "Slab-cliff jump",
      "unconfirmed",
      `Consumption crossed ${crossed} ${unitLabel}, but the cliff behavior (telescopic vs all-units) is unconfirmed, so the impact cannot be judged.`,
      details
    );
  }

  const nonTelescopic = cliffType === "NON_TELESCOPIC_ALL_UNITS_AT_SLAB_RATE";
  return makeCheck(
    input.utilityType,
    "CHECK_3_CLIFF",
    "Slab-cliff jump",
    "flag",
    nonTelescopic
      ? `Consumption crossed ${crossed} ${unitLabel}; under all-units-at-slab-rate pricing this can raise the whole bill sharply (legitimate cliff).`
      : `Consumption crossed ${crossed} ${unitLabel}; under incremental pricing only the extra units move to the higher rate.`,
    { ...details, nonTelescopic }
  );
}

/* ------------------------------------------------------------------ */
/* 6. Subsidy and surcharges                                           */
/* ------------------------------------------------------------------ */

export function evaluateSubsidyAndSurcharges(input: AuditInput): CheckResult {
  const details: Record<string, string | number | boolean | null> = {};
  const notes: string[] = [];
  let status: CheckStatus = "pass";

  if (input.utilityType === "electricity") {
    const gj = ELEC.subsidyRules.find((s) => s.schemeId === "GRUHA_JYOTHI");
    const ceiling = gj ? gj.consumptionCeilingUnits : null;
    details.gruhaJyothiRegistered = input.gruhaJyothiRegistered ?? null;
    details.gruhaJyothiCeilingUnits = ceiling;

    if (input.gruhaJyothiRegistered === true) {
      if (!isNum(ceiling)) {
        status = "unconfirmed";
        notes.push("Gruha Jyothi consumption ceiling is unconfirmed; eligibility cannot be judged.");
      } else if (input.billedUnits <= ceiling && input.billedAmount > 0) {
        status = "flag";
        notes.push(
          `Household is marked as registered and units (${input.billedUnits}) are within the ceiling (${ceiling}), yet a non-zero amount was billed. Check treatment with the utility.`
        );
      } else {
        notes.push("Gruha Jyothi registration noted; billing treatment is unconfirmed.");
        status = "unconfirmed";
      }
    } else {
      notes.push("No Gruha Jyothi registration supplied.");
    }

    const s = input.surchargesOnBill ?? {};
    const surchargeMap: Array<[string, number | undefined]> = [
      ["FPPCA", s.fppca],
      ["TRUE_UP", s.trueUp],
      ["LATE_PAYMENT", s.lateFee],
    ];
    for (const [id, amount] of surchargeMap) {
      if (isNum(amount) && amount > 0) {
        const rule = ELEC.surchargeRules.find((r) => r.surchargeId === id);
        const confirmed = !!rule && rule.applicable === true && isNum(rule.ratePerUnit);
        details[`surcharge_${id}`] = amount;
        if (!confirmed) {
          if (status === "pass") status = "unconfirmed";
          notes.push(`${id} of ₹${round2(amount)} appears on the bill but its rule is unconfirmed.`);
        }
      }
    }
  } else {
    const scheme = WATER.rebateRules.find((r) => r.schemeId === "FREE_20_KL");
    const limit = scheme ? scheme.freeLimitKL : null;
    details.freeWaterSchemeRegistered = input.freeWaterSchemeRegistered ?? null;
    details.freeLimitKL = limit;

    if (input.freeWaterSchemeRegistered === true) {
      if (!isNum(limit)) {
        status = "unconfirmed";
        notes.push("20 KL free-water limit is unconfirmed.");
      } else if (input.billedUnits <= limit && input.billedAmount > 0) {
        status = "flag";
        notes.push(
          `Units (${input.billedUnits} KL) are within the ${limit} KL scheme limit but a non-zero amount was billed. Confirm whether sewerage cess or minimum charges legitimately apply.`
        );
      } else {
        status = "unconfirmed";
        notes.push("Treatment above the free limit is unconfirmed.");
      }
    } else {
      notes.push("No 20 KL scheme registration supplied.");
    }
  }

  return makeCheck(
    input.utilityType,
    "CHECK_4_SUBSIDY",
    "Subsidy / surcharge verification",
    status,
    notes.join(" "),
    details
  );
}

/* ------------------------------------------------------------------ */
/* 7. Historical and seasonal anomaly                                  */
/* ------------------------------------------------------------------ */

/** Seasonal expectation multipliers are intentionally NOT hardcoded; the check
 *  only labels the season and softens (never hides) a flag. */
export function evaluateHistoricalAndSeasonalAnomaly(input: AuditInput): CheckResult {
  const prev = input.previousBills.slice(0, 3);
  const season = seasonOf(input.billingMonth);
  const details: Record<string, string | number | boolean | null> = {
    season,
    previousBillCount: prev.length,
    avgUnits: null,
    avgAmount: null,
    unitsRatio: null,
    amountRatio: null,
  };

  if (prev.length === 0) {
    return makeCheck(
      input.utilityType,
      "CHECK_5_HISTORY",
      "Historical / seasonal anomaly",
      "unconfirmed",
      "No previous bills supplied for comparison.",
      details
    );
  }

  const unitsSum = prev.reduce((a, b) => a + b.billedUnits, 0);
  const amountPaiseSum = prev.reduce((a, b) => a + toPaise(b.billedAmount), 0);
  const avgUnits = round2(unitsSum / prev.length);
  const avgAmount = fromPaise(Math.round(amountPaiseSum / prev.length));
  details.avgUnits = avgUnits;
  details.avgAmount = avgAmount;

  const unitsRatio = avgUnits > 0 ? round2(input.billedUnits / avgUnits) : null;
  const amountRatio = avgAmount > 0 ? round2(input.billedAmount / avgAmount) : null;
  details.unitsRatio = unitsRatio;
  details.amountRatio = amountRatio;

  // Statistical thresholds for anomaly detection (not tariff data).
  const SPIKE_RATIO = 1.5;
  const DOUBLE_RATIO = 2.0;

  const amountSpiked = amountRatio !== null && amountRatio >= SPIKE_RATIO;
  const unitsSpiked = unitsRatio !== null && unitsRatio >= SPIKE_RATIO;
  const doubled = amountRatio !== null && amountRatio >= DOUBLE_RATIO;
  const amountOutpacesUnits =
    amountRatio !== null && unitsRatio !== null && amountRatio - unitsRatio >= 0.5;

  details.amountOutpacesUnits = amountOutpacesUnits;
  details.doubled = doubled;

  if (amountSpiked || unitsSpiked) {
    const seasonNote =
      season === "summer" && input.utilityType === "electricity"
        ? " Summer months commonly raise cooling load, so part of the rise may be seasonal."
        : season === "monsoon" && input.utilityType === "water"
        ? " Monsoon months can change water usage patterns."
        : "";
    return makeCheck(
      input.utilityType,
      "CHECK_5_HISTORY",
      "Historical / seasonal anomaly",
      "flag",
      `Bill is ${amountRatio ?? "n/a"}x the average amount and ${unitsRatio ?? "n/a"}x the average units of recent bills.` +
        (amountOutpacesUnits ? " The amount rose faster than the units." : "") +
        seasonNote,
      details
    );
  }

  if (amountOutpacesUnits) {
    return makeCheck(
      input.utilityType,
      "CHECK_5_HISTORY",
      "Historical / seasonal anomaly",
      "flag",
      "The amount rose noticeably faster than the units consumed.",
      details
    );
  }

  return makeCheck(
    input.utilityType,
    "CHECK_5_HISTORY",
    "Historical / seasonal anomaly",
    "pass",
    "Units and amount are in line with recent bills.",
    details
  );
}

/* ------------------------------------------------------------------ */
/* 8. Official domain legitimacy                                       */
/* ------------------------------------------------------------------ */

function hostnameOf(link: string): string | null {
  try {
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(link) ? link : `https://${link}`;
    const u = new URL(withScheme);
    return u.hostname.toLowerCase();
  } catch {
    return null;
  }
}

function hostMatchesAllowlist(host: string, allowlist: string[]): boolean {
  return allowlist.some((entry) => {
    const d = entry.trim().toLowerCase().replace(/^\*\./, "");
    if (!d) return false;
    return host === d || host.endsWith(`.${d}`);
  });
}

export function checkOfficialDomainLegitimacy(
  paymentLinks: string[],
  district: string
): DomainCheckResult[] {
  const routing = resolveDistrictRouting(district, "", "electricity");
  const allowlist = routing.officialDomainAllowlist.filter(
    (d) => typeof d === "string" && d.trim() !== ""
  );

  return (paymentLinks ?? []).map((link): DomainCheckResult => {
    const hostname = hostnameOf(link);
    if (hostname === null) {
      return {
        link,
        hostname: null,
        status: "unconfirmed",
        message: "Link could not be parsed; do not pay through it until verified.",
        placeholderTag: PLACEHOLDER_TAG,
      };
    }
    if (allowlist.length === 0) {
      return {
        link,
        hostname,
        status: "unconfirmed",
        message:
          "Official domain allowlist is not loaded, so this link cannot be confirmed as official. Verify on the utility's printed bill or official site.",
        placeholderTag: PLACEHOLDER_TAG,
      };
    }
    if (hostMatchesAllowlist(hostname, allowlist)) {
      return {
        link,
        hostname,
        status: "safe",
        message: "Domain matches the official allowlist.",
        placeholderTag: routing.placeholderTag || null,
      };
    }
    return {
      link,
      hostname,
      status: "unsafe",
      message: "Domain is not on the official allowlist. Do not pay or enter details; verify with the utility.",
      placeholderTag: routing.placeholderTag || null,
    };
  });
}

/* ------------------------------------------------------------------ */
/* 9. Orchestrator                                                     */
/* ------------------------------------------------------------------ */

function buildSlabRecalcCheck(
  input: AuditInput,
  expected: ExpectedBillResult
): CheckResult {
  const details: Record<string, string | number | boolean | null> = {
    billedAmount: input.billedAmount,
    expectedAmount: expected.expectedAmount,
    missingCount: expected.missing.length,
    missing: expected.missing.join("; ") || null,
  };

  if (expected.status === "unconfirmed" || expected.expectedAmount === null) {
    return makeCheck(
      input.utilityType,
      "CHECK_1_SLAB",
      "Slab recalculation",
      "unconfirmed",
      "Tariff inputs are unconfirmed, so the bill cannot be recalculated. Arithmetic was skipped.",
      details
    );
  }

  const diffPaise = toPaise(input.billedAmount) - toPaise(expected.expectedAmount);
  details.differencePaise = diffPaise;
  // Tolerance of ₹1 (100 paise) for rounding on the utility's side.
  if (Math.abs(diffPaise) <= 100) {
    return makeCheck(input.utilityType, "CHECK_1_SLAB", "Slab recalculation", "pass", "Billed amount matches the recalculated amount within rounding tolerance.", details);
  }
  return makeCheck(
    input.utilityType,
    "CHECK_1_SLAB",
    "Slab recalculation",
    "flag",
    `Billed amount differs from the recalculated amount by ₹${fromPaise(Math.abs(diffPaise))}.`,
    details
  );
}

function collectCitations(input: AuditInput, routing: DistrictRoutingResult): SourceCitation[] {
  const meta = ruleMeta(input.utilityType);
  const mk = (checkId: string): SourceCitation => ({
    checkId,
    sourceName: meta.sourceName,
    sourceUrl: meta.sourceUrl,
    effectiveDate: meta.effectiveDate,
    verificationStatus: meta.verificationStatus,
  });
  return [
    mk("CHECK_1_SLAB"),
    mk("CHECK_2_METER"),
    mk("CHECK_3_CLIFF"),
    mk("CHECK_4_SUBSIDY"),
    mk("CHECK_5_HISTORY"),
    {
      checkId: "ROUTING",
      sourceName: DISTRICTS.sourceName,
      sourceUrl: DISTRICTS.sourceUrl,
      effectiveDate: DISTRICTS.effectiveDate,
      verificationStatus: routing.placeholderTag
        ? routing.placeholderTag
        : DISTRICTS.verificationStatus,
    },
  ];
}

export function runAuditEngine(input: AuditInput): AuditResult {
  const routing = resolveDistrictRouting(input.district, input.pinCode, input.utilityType);
  const expected = calculateExpectedBill(input);

  const slabRecalculation = buildSlabRecalcCheck(input, expected);
  const meterMismatch = evaluateMeterMismatch(input);
  const slabCliff = detectSlabCliff(input);
  const subsidyAndSurcharges = evaluateSubsidyAndSurcharges(input);
  const historicalAnomaly = evaluateHistoricalAndSeasonalAnomaly(input);

  const domainChecks = checkOfficialDomainLegitimacy(input.paymentLinks, input.district);
  const domainOverallStatus: DomainStatus = domainChecks.some((d) => d.status === "unsafe")
    ? "unsafe"
    : domainChecks.length > 0 && domainChecks.every((d) => d.status === "safe")
    ? "safe"
    : "unconfirmed";

  // Variance only when a confirmed expectedAmount exists.
  let varianceRupees: number | null = null;
  let variancePercent: number | null = null;
  if (expected.expectedAmount !== null) {
    const diffPaise = toPaise(input.billedAmount) - toPaise(expected.expectedAmount);
    varianceRupees = fromPaise(diffPaise);
    const expectedPaise = toPaise(expected.expectedAmount);
    variancePercent =
      expectedPaise > 0 ? round2((diffPaise * 100) / expectedPaise) : null;
  }

  // Verdict selection (deterministic priority order).
  let verdict: AuditVerdict;
  let verdictReason: string;

  const hardMeterIssue =
    meterMismatch.status === "flag" &&
    (meterMismatch.message.includes("serial") ||
      meterMismatch.message.includes("do not match") ||
      meterMismatch.message.includes("differs from the physical") ||
      meterMismatch.message.includes("lower than"));

  if (slabRecalculation.status === "flag" || hardMeterIssue) {
    verdict = "billing_error";
    verdictReason = slabRecalculation.status === "flag"
      ? "Recalculated amount does not match the billed amount."
      : "Meter, reading or serial data is inconsistent with the bill.";
  } else if (
    slabCliff.status === "flag" &&
    slabRecalculation.status === "pass"
  ) {
    verdict = "legitimate_cliff";
    verdictReason =
      "Consumption crossed a slab threshold and the recalculated bill matches the billed amount.";
  } else if (
    historicalAnomaly.status === "flag" ||
    meterMismatch.status === "flag" ||
    subsidyAndSurcharges.status === "flag"
  ) {
    verdict = "suspicious_spike";
    verdictReason =
      "The bill deviates from recent history or has an estimated reading or subsidy issue, but a tariff-based error is not confirmed.";
  } else if (
    slabRecalculation.status === "pass" &&
    meterMismatch.status !== "unconfirmed"
  ) {
    verdict = "verified_accurate";
    verdictReason = "Recalculation and meter checks agree with the billed amount.";
  } else {
    verdict = "unconfirmed";
    verdictReason =
      "Key tariff or reading inputs are unconfirmed, so no firm verdict can be given.";
  }

  return {
    utilityType: input.utilityType,
    routing,
    expected,
    checks: {
      slabRecalculation,
      meterMismatch,
      slabCliff,
      subsidyAndSurcharges,
      historicalAnomaly,
    },
    domainChecks,
    domainOverallStatus,
    billedAmount: round2(input.billedAmount),
    expectedAmount: expected.expectedAmount,
    varianceRupees,
    variancePercent,
    verdict,
    verdictReason,
    sourceCitations: collectCitations(input, routing),
    placeholderTag: PLACEHOLDER_TAG,
    disclaimer: ENGINE_DISCLAIMER,
  };
}