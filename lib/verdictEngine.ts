/**
 * lib/verdictEngine.ts
 * Deterministic 4-state audit, check suite, "Why did it rise?" decomposition,
 * utility-isolated escalation, and evidence checklist generator.
 * Zero LLM calls.
 */

import {
  calculateBill,
  resolveTariff,
  type BillCalculationResult,
  type TariffConfig,
  type UtilityKind,
} from "./tariffs.ts";

export type LangCode = "en" | "te" | "hi";
export type VerdictCode =
  | "BILL_CORRECT"
  | "LIKELY_ERROR"
  | "EXPLAINED_BUT_HIGH"
  | "CANNOT_VERIFY";
export type ConfidenceLevel = "High" | "Medium" | "Low";
export type CheckBadge = "PASS" | "FLAG" | "NEEDS_DATA";
export type ReadingType = "actual" | "estimated" | "locked" | "rna" | "unknown";

export interface HistoricalBillEntry {
  billingMonth: string; // "YYYY-MM"
  units: number;
  amount: number;
}

export interface BillData {
  utilityType: UtilityKind;
  detectedUtilityType?: UtilityKind | null;
  utilityBoard: string | null;
  district: string;
  pinCode?: string | null;
  consumerNo: string | null;
  consumerNameMasked?: string | null;
  tariffCategory?: string | null; // e.g. "LT-I Domestic" or "Commercial"
  billingMonth: string;
  billingDays?: number | null;
  billReadingDate?: string | null; // YYYY-MM-DD
  dueDate?: string | null;
  previousReading: number | null;
  currentReadingBilled: number | null;
  billedUnits: number | null;
  billedAmount: number | null;
  readingType?: ReadingType;
  meterSerialOnBill?: string | null;
  sanctionedLoadKw?: number | null;
  subsidyEligible?: boolean;
  arrears?: number | null;
  lateFee?: number | null;
  duplicateChargeDetected?: boolean;
  surchargesOnBill?: number | null;
  previousBills: HistoricalBillEntry[];
  unreadableBill?: boolean;
}

export interface MeterData {
  meterReadingActual: number | null;
  meterPhotoDate?: string | null; // YYYY-MM-DD
  meterSerialPhysical?: string | null;
  photoBlurry?: boolean;
}

export interface CheckResultItem {
  id: string;
  title: string;
  badge: CheckBadge;
  summary: string;
  detail: string;
}

export interface RiseDriver {
  id: string;
  label: string;
  rupeeImpact: number;
  explanation: string;
}

export interface EvidenceChecklistItem {
  id: string;
  document: string;
  status: "Provided" | "Missing" | "Optional";
  whyItMatters: string;
}

export interface FullAuditReport {
  utilityType: UtilityKind;
  unitLabel: "kWh" | "KL";
  utilityMismatchWarning: string | null;
  verdict: VerdictCode;
  confidence: ConfidenceLevel;
  reasons: string[];
  tariff: TariffConfig | null;
  calculation: BillCalculationResult | null;
  billedAmount: number | null;
  expectedAmount: number | null;
  varianceRupees: number | null;
  variancePercent: number | null;
  checks: CheckResultItem[];
  whyItRose: {
    hasIncrease: boolean;
    priorAvgAmount: number | null;
    priorAvgUnits: number | null;
    amountRatio: number | null;
    unitsRatio: number | null;
    drivers: RiseDriver[];
    plainSummary: Record<LangCode, string>;
  };
  chronologicalHistory: HistoricalBillEntry[];
  evidenceChecklist: EvidenceChecklistItem[];
  nextStepsTitle: string;
  nextSteps: string[];
  complaintRecommended: boolean;
  escalationLadder: string[];
  missingDataList: string[];
  disclaimer: string;
}

function daysBetween(startIso?: string | null, endIso?: string | null): number | null {
  if (!startIso || !endIso) return null;
  const a = Date.parse(startIso);
  const b = Date.parse(endIso);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / 86_400_000);
}

function isSummerMonth(billingMonth: string): boolean {
  const m = Number(billingMonth.split("-")[1]);
  return m >= 3 && m <= 6;
}

function computeAvgDailyUnits(bill: BillData): number {
  if (bill.previousBills.length > 0) {
    const avgUnits =
      bill.previousBills.reduce((s, b) => s + b.units, 0) / bill.previousBills.length;
    return Math.max(1, avgUnits / 30);
  }
  const days = bill.billingDays && bill.billingDays > 0 ? bill.billingDays : 30;
  return Math.max(1, (bill.billedUnits ?? 150) / days);
}

export function evaluateAudit(
  bill: BillData,
  meter: MeterData = { meterReadingActual: null }
): FullAuditReport {
  const utilityType = bill.utilityType;
  const unitLabel: "kWh" | "KL" = utilityType === "electricity" ? "kWh" : "KL";
  const tariff = resolveTariff(utilityType, bill.utilityBoard);

  const utilityMismatchWarning =
    bill.detectedUtilityType && bill.detectedUtilityType !== utilityType
      ? `The uploaded bill appears to be ${bill.detectedUtilityType.toUpperCase()}, but "${utilityType.toUpperCase()}" is selected. Please confirm the utility type.`
      : null;

  const missingDataList: string[] = [];
  if (bill.unreadableBill) missingDataList.push("A clear, unblurred copy of the current bill");
  if (!tariff) {
    missingDataList.push(
      `Official tariff schedule for ${bill.utilityBoard || bill.district} (${utilityType})`
    );
  }
  if (bill.billedUnits === null || bill.billedUnits < 0) {
    missingDataList.push(`Billed consumption (${unitLabel})`);
  }
  if (bill.billedAmount === null || bill.billedAmount < 0) {
    missingDataList.push("Total billed amount (₹)");
  }

  const billingDays = bill.billingDays && bill.billingDays > 0 ? bill.billingDays : 30;

  let calculation: BillCalculationResult | null = null;
  if (tariff && bill.billedUnits !== null && bill.billedUnits >= 0) {
    calculation = calculateBill(bill.billedUnits, tariff, billingDays, {
      sanctionedLoadKw: bill.sanctionedLoadKw ?? 1,
      subsidyEligible: bill.subsidyEligible ?? false,
      inGhmcLimits: bill.district.toLowerCase().includes("hyderabad") || bill.utilityBoard === "HMWSSB",
      arrears: bill.arrears ?? 0,
      lateFee: bill.lateFee ?? 0,
      surchargesOverride: bill.surchargesOnBill ?? undefined,
    });
  }

  const expectedAmount = calculation ? calculation.total : null;
  const billedAmount = bill.billedAmount;
  const varianceRupees =
    billedAmount !== null && expectedAmount !== null
      ? Math.round((billedAmount - expectedAmount) * 100) / 100
      : null;
  const variancePercent =
    varianceRupees !== null && expectedAmount !== null && expectedAmount > 0
      ? Math.round((varianceRupees / expectedAmount) * 1000) / 10
      : null;

  // ------------------------------------------------------------------
  // Task 5: Deterministic Checks (PASS / FLAG / NEEDS_DATA)
  // ------------------------------------------------------------------
  const checks: CheckResultItem[] = [];
  let hasHardTariffError = false;
  let hasHardMeterError = false;
  let hasHardCategoryOrDupError = false;
  let hasEstimatedSpike = false;

  // Check 1: Tariff Recalculation
  if (!tariff || expectedAmount === null || billedAmount === null) {
    checks.push({
      id: "tariff_recalc",
      title: "Tariff & Slab Recalculation",
      badge: "NEEDS_DATA",
      summary: "Tariff or bill totals missing — cannot verify arithmetic yet.",
      detail: !tariff
        ? `No verified tariff loaded for ${bill.utilityBoard ?? bill.district}.`
        : "Enter or confirm billed units and billed amount to recalculate.",
    });
  } else {
    const tolerance = Math.max(10, Math.round(expectedAmount * 0.02 * 100) / 100);
    const diff = Math.abs(billedAmount - expectedAmount);
    if (diff <= tolerance) {
      checks.push({
        id: "tariff_recalc",
        title: "Tariff & Slab Recalculation",
        badge: "PASS",
        summary: `Matches tariff math (Billed ₹${billedAmount} vs Expected ₹${expectedAmount}).`,
        detail: `Difference of ₹${Math.round(diff)} is within ±2% / ±₹10 rounding tolerance.`,
      });
    } else {
      hasHardTariffError = true;
      checks.push({
        id: "tariff_recalc",
        title: "Tariff & Slab Recalculation",
        badge: "FLAG",
        summary: `Billed ₹${billedAmount} differs from expected ₹${expectedAmount} by ₹${
          varianceRupees ?? 0
        }.`,
        detail: `Exceeds ±2% / ±₹10 tolerance under ${tariff.name}.`,
      });
    }
  }

  // Check 2: Meter vs Bill (with date-gap adjustment & serial check)
  const readingType = bill.readingType ?? "actual";
  const serialMismatch =
    Boolean(bill.meterSerialOnBill) &&
    Boolean(meter.meterSerialPhysical) &&
    bill.meterSerialOnBill!.trim().toUpperCase() !==
      meter.meterSerialPhysical!.trim().toUpperCase();

  if (serialMismatch) {
    hasHardMeterError = true;
    checks.push({
      id: "meter_check",
      title: "Meter Reading & Serial Verification",
      badge: "FLAG",
      summary: `Meter serial mismatch: bill shows ${bill.meterSerialOnBill}, photo shows ${meter.meterSerialPhysical}.`,
      detail: "Your bill may have been mapped to a neighbour's meter.",
    });
  } else if (meter.photoBlurry) {
    checks.push({
      id: "meter_check",
      title: "Meter Reading & Serial Verification",
      badge: "NEEDS_DATA",
      summary: "Meter photo is blurry — digits could not be read reliably.",
      detail: "Take a clear, well-lit photo of the meter display and serial number.",
    });
  } else if (meter.meterReadingActual === null || bill.currentReadingBilled === null) {
    checks.push({
      id: "meter_check",
      title: "Meter Reading & Serial Verification",
      badge: "NEEDS_DATA",
      summary: "Physical meter reading or billed reading not provided.",
      detail: "Upload a meter photo with today's date to verify the billed reading.",
    });
  } else {
    const gapDays = daysBetween(bill.billReadingDate, meter.meterPhotoDate);
    const diffUnits = meter.meterReadingActual - bill.currentReadingBilled;
    if (diffUnits < 0) {
      hasHardMeterError = true;
      checks.push({
        id: "meter_check",
        title: "Meter Reading & Serial Verification",
        badge: "FLAG",
        summary: `Physical meter (${meter.meterReadingActual}) is ${Math.abs(
          diffUnits
        )} ${unitLabel} LOWER than billed reading (${bill.currentReadingBilled}).`,
        detail:
          "A meter cannot run backward; this is hard evidence of an over-read or wrong entry.",
      });
    } else if (gapDays === null) {
      checks.push({
        id: "meter_check",
        title: "Meter Reading & Serial Verification",
        badge: diffUnits === 0 ? "PASS" : "NEEDS_DATA",
        summary:
          diffUnits === 0
            ? `Meter reading (${meter.meterReadingActual}) exactly matches billed reading.`
            : `Meter is ${diffUnits} ${unitLabel} higher than bill; add photo date to confirm daily usage gap.`,
        detail:
          diffUnits === 0
            ? "Reading verified."
            : "Provide the date you took the meter photo so we can check days elapsed.",
      });
    } else {
      const avgDaily = computeAvgDailyUnits(bill);
      const plausibleMax = Math.max(15, Math.round(avgDaily * Math.max(1, gapDays) * 1.6));
      if (diffUnits > plausibleMax) {
        hasHardMeterError = true;
        checks.push({
          id: "meter_check",
          title: "Meter Reading & Serial Verification",
          badge: "FLAG",
          summary: `Meter rose ${diffUnits} ${unitLabel} in ${gapDays} days (plausible max ~${plausibleMax} ${unitLabel}).`,
          detail: "Check for meter jump, reading error, or continuous leak/load.",
        });
      } else {
        checks.push({
          id: "meter_check",
          title: "Meter Reading & Serial Verification",
          badge: "PASS",
          summary: `Meter (${meter.meterReadingActual}) is consistent with billed (${bill.currentReadingBilled}) over ${gapDays} days (+${diffUnits} ${unitLabel}).`,
          detail: "Direction and magnitude match normal daily consumption.",
        });
      }
    }
  }

  // Check 3: Billing Period & Reading Type
  if (readingType === "estimated" || readingType === "locked" || readingType === "rna") {
    const priorAvgU =
      bill.previousBills.length > 0
        ? bill.previousBills.reduce((s, b) => s + b.units, 0) / bill.previousBills.length
        : null;
    if (priorAvgU && bill.billedUnits && bill.billedUnits > priorAvgU * 1.25) {
      hasEstimatedSpike = true;
      checks.push({
        id: "period_reading_type",
        title: "Billing Period & Reading Type",
        badge: "FLAG",
        summary: `Estimated/locked reading (${readingType.toUpperCase()}) billed ${bill.billedUnits} ${unitLabel} vs prior avg ${Math.round(
          priorAvgU
        )} ${unitLabel}.`,
        detail: "Estimated bills above your normal usage should be adjusted against an actual meter photo.",
      });
    } else {
      checks.push({
        id: "period_reading_type",
        title: "Billing Period & Reading Type",
        badge: "NEEDS_DATA",
        summary: `Bill marked as ${readingType.toUpperCase()} reading (${billingDays} days).`,
        detail: "Submit an actual meter photo to replace the estimated reading.",
      });
    }
  } else if (billingDays > 34) {
    const extraDays = billingDays - 30;
    checks.push({
      id: "period_reading_type",
      title: "Billing Period & Reading Type",
      badge: "FLAG",
      summary: `Longer billing cycle: ${billingDays} days (${extraDays} extra days vs 30-day cycle).`,
      detail: `Pro-rated slabs and ${extraDays} extra days of usage directly increased this bill.`,
    });
  } else {
    checks.push({
      id: "period_reading_type",
      title: "Billing Period & Reading Type",
      badge: "PASS",
      summary: `Standard ${billingDays}-day cycle with actual meter reading.`,
      detail: "No billing-period distortion detected.",
    });
  }

  // Check 4: Category, Duplicate Charges & Arrears
  const wrongCategory =
    Boolean(bill.tariffCategory) &&
    bill.tariffCategory!.toLowerCase().includes("commercial");

  if (wrongCategory || bill.duplicateChargeDetected) {
    hasHardCategoryOrDupError = true;
    checks.push({
      id: "category_charges",
      title:
        utilityType === "water"
          ? "Category, Sewerage Cess & Duplicate Charges"
          : "Tariff Category, Arrears & Duplicate Charges",
      badge: "FLAG",
      summary: wrongCategory
        ? `Wrong tariff category detected (${bill.tariffCategory}) on a domestic connection.`
        : "Duplicate or repeated line-item charge detected on bill.",
      detail: "This is a clear billing-side error eligible for correction.",
    });
  } else {
    checks.push({
      id: "category_charges",
      title:
        utilityType === "water"
          ? "Category, Sewerage Cess & Duplicate Charges"
          : "Tariff Category, Arrears & Duplicate Charges",
      badge: "PASS",
      summary:
        (bill.arrears ?? 0) > 0 || (bill.lateFee ?? 0) > 0
          ? `Category verified; includes ₹${
              (bill.arrears ?? 0) + (bill.lateFee ?? 0)
            } in arrears/late fees.`
          : "Domestic category verified with no duplicate charges.",
      detail:
        utilityType === "water"
          ? "Sewerage cess and water charges checked."
          : "Fixed charges, duty, and surcharges checked.",
    });
  }

  // Check 5: Historical & Seasonal / Leak Check
  const chronologicalHistory = [...bill.previousBills].sort((a, b) =>
    a.billingMonth.localeCompare(b.billingMonth)
  );
  const priorAvgUnits =
    chronologicalHistory.length > 0
      ? Math.round(
          (chronologicalHistory.reduce((s, b) => s + b.units, 0) /
            chronologicalHistory.length) *
            10
        ) / 10
      : null;
  const priorAvgAmount =
    chronologicalHistory.length > 0
      ? Math.round(
          chronologicalHistory.reduce((s, b) => s + b.amount, 0) /
            chronologicalHistory.length
        )
      : null;

  if (chronologicalHistory.length === 0 || bill.billedUnits === null) {
    checks.push({
      id: "historical_seasonal",
      title:
        utilityType === "water"
          ? "Usage History & Leak Indicator"
          : "Usage History & Seasonal Pattern",
      badge: "NEEDS_DATA",
      summary: "No previous bills provided for historical comparison.",
      detail: "Add 2–3 prior bills to see whether this month's usage is unusual.",
    });
  } else {
    const ratio = priorAvgUnits && priorAvgUnits > 0 ? bill.billedUnits / priorAvgUnits : 1;
    if (ratio >= 1.35) {
      checks.push({
        id: "historical_seasonal",
        title:
          utilityType === "water"
            ? "Usage History & Leak Indicator"
            : "Usage History & Seasonal Pattern",
        badge: "FLAG",
        summary: `Usage jumped ${ratio.toFixed(1)}× (${bill.billedUnits} vs avg ${priorAvgUnits} ${unitLabel}).`,
        detail:
          utilityType === "water"
            ? "Sudden KL spikes often point to an underground/toilet leak or continuous float-valve overflow."
            : isSummerMonth(bill.billingMonth)
            ? "Summer cooling (AC/cooler) commonly drives 1.5×–2.2× higher kWh."
            : "Check high-load appliances (geyser, AC, water pump) or meter accuracy.",
      });
    } else {
      checks.push({
        id: "historical_seasonal",
        title:
          utilityType === "water"
            ? "Usage History & Leak Indicator"
            : "Usage History & Seasonal Pattern",
        badge: "PASS",
        summary: `Usage (${bill.billedUnits} ${unitLabel}) is in line with prior avg (${priorAvgUnits} ${unitLabel}).`,
        detail: "No unusual consumption spike compared to prior months.",
      });
    }
  }

  // ------------------------------------------------------------------
  // Task 4: "Why did it rise?" Ranked Drivers + Plain Templates
  // ------------------------------------------------------------------
  const drivers: RiseDriver[] = [];
  const amountRatio =
    billedAmount !== null && priorAvgAmount && priorAvgAmount > 0
      ? Math.round((billedAmount / priorAvgAmount) * 100) / 100
      : null;
  const unitsRatio =
    bill.billedUnits !== null && priorAvgUnits && priorAvgUnits > 0
      ? Math.round((bill.billedUnits / priorAvgUnits) * 100) / 100
      : null;

  const hasIncrease =
    billedAmount !== null &&
    priorAvgAmount !== null &&
    billedAmount > priorAvgAmount + 50;

  if (
    hasIncrease &&
    tariff &&
    calculation &&
    bill.billedUnits !== null &&
    priorAvgUnits !== null &&
    priorAvgAmount !== null
  ) {
    // Baseline calculation at prior average units
    const baselineCalc = calculateBill(priorAvgUnits, tariff, 30, {
      sanctionedLoadKw: bill.sanctionedLoadKw ?? 1,
      subsidyEligible: bill.subsidyEligible ?? false,
      inGhmcLimits:
        bill.district.toLowerCase().includes("hyderabad") ||
        bill.utilityBoard === "HMWSSB",
    });

    const totalJump = Math.max(0, Math.round(billedAmount - priorAvgAmount));

    // 1. Subsidy lost
    if (calculation.subsidyLostBecauseOverLimit) {
      const subsidyValue = Math.round(baselineCalc.energyOrWaterCharges);
      if (subsidyValue > 0) {
        drivers.push({
          id: "subsidy_lost",
          label: "Free-units subsidy lost",
          rupeeImpact: subsidyValue,
          explanation: `Crossing ${tariff.subsidy_rule?.free_limit_units ?? 200} ${unitLabel} removed the zero-bill subsidy benefit.`,
        });
      }
    }

    // 2. Billing period longer than 30 days
    if (billingDays > 32) {
      const calcAt30 = calculateBill(bill.billedUnits, tariff, 30, {
        sanctionedLoadKw: bill.sanctionedLoadKw ?? 1,
        subsidyEligible: bill.subsidyEligible ?? false,
      });
      const periodImpact = Math.max(0, Math.round(calculation.total - calcAt30.total));
      if (periodImpact > 10) {
        drivers.push({
          id: "longer_period",
          label: `Longer billing period (${billingDays} days)`,
          rupeeImpact: periodImpact,
          explanation: `This cycle covered ${billingDays} days instead of 30 days.`,
        });
      }
    }

    // 3. Arrears / late fee
    const arrearsImpact = Math.round((bill.arrears ?? 0) + (bill.lateFee ?? 0));
    if (arrearsImpact > 0) {
      drivers.push({
        id: "arrears",
        label: "Arrears or late fee",
        rupeeImpact: arrearsImpact,
        explanation: `Includes ₹${arrearsImpact} carried forward from an earlier cycle.`,
      });
    }

    // 4. Higher usage + slab jump
    const accounted = drivers.reduce((s, d) => s + d.rupeeImpact, 0);
    const remainingUsageImpact = Math.max(0, totalJump - accounted);
    if (remainingUsageImpact > 0) {
      const slabJumpMention =
        amountRatio && unitsRatio && amountRatio > unitsRatio * 1.15;
      drivers.push({
        id: slabJumpMention ? "usage_and_slab_jump" : "more_units",
        label: slabJumpMention
          ? "Higher usage + higher tariff slab"
          : `More ${unitLabel} used`,
        rupeeImpact: remainingUsageImpact,
        explanation: slabJumpMention
          ? `Usage rose ${unitsRatio}× (${priorAvgUnits} → ${bill.billedUnits} ${unitLabel}), moving into a costlier tariff tier.`
          : `Consumption rose from ${priorAvgUnits} to ${bill.billedUnits} ${unitLabel}.`,
      });
    }

    drivers.sort((a, b) => b.rupeeImpact - a.rupeeImpact);
  }

  const plainSummary = buildPlainRiseSummary(
    utilityType,
    unitLabel,
    bill,
    calculation,
    priorAvgUnits,
    priorAvgAmount,
    unitsRatio,
    amountRatio
  );

  // ------------------------------------------------------------------
  // Task 1: Strict 4-State Verdict
  // ------------------------------------------------------------------
  let verdict: VerdictCode;
  let confidence: ConfidenceLevel = "High";
  const reasons: string[] = [];

  if (missingDataList.length > 0) {
    verdict = "CANNOT_VERIFY";
    confidence = "Low";
    reasons.push(
      ...missingDataList.map((m) => `Missing required input: ${m}.`)
    );
  } else if (hasHardTariffError || hasHardMeterError || hasHardCategoryOrDupError || hasEstimatedSpike) {
    verdict = "LIKELY_ERROR";
    confidence = hasHardMeterError || hasHardTariffError ? "High" : "Medium";
    if (hasHardTariffError && varianceRupees !== null && expectedAmount !== null) {
      reasons.push(
        `Billed amount (₹${billedAmount}) differs from tariff calculation (₹${expectedAmount}) by ₹${varianceRupees}.`
      );
    }
    if (hasHardMeterError) {
      const mCheck = checks.find((c) => c.id === "meter_check");
      if (mCheck) reasons.push(mCheck.summary);
    }
    if (hasHardCategoryOrDupError) {
      const cCheck = checks.find((c) => c.id === "category_charges");
      if (cCheck) reasons.push(cCheck.summary);
    }
    if (hasEstimatedSpike) {
      const pCheck = checks.find((c) => c.id === "period_reading_type");
      if (pCheck) reasons.push(pCheck.summary);
    }
  } else {
    // Arithmetically correct & no meter/category errors
    const isMateriallyHigh =
      (priorAvgAmount !== null &&
        billedAmount !== null &&
        billedAmount > priorAvgAmount * 1.25 &&
        billedAmount - priorAvgAmount > 200) ||
      billingDays > 34 ||
      Boolean(calculation?.subsidyLostBecauseOverLimit);

    if (isMateriallyHigh) {
      verdict = "EXPLAINED_BUT_HIGH";
      confidence = chronologicalHistory.length >= 2 ? "High" : "Medium";
      reasons.push(
        `Tariff arithmetic is correct (Billed ₹${billedAmount} vs Expected ₹${expectedAmount}).`
      );
      if (unitsRatio && priorAvgUnits !== null) {
        reasons.push(
          `Consumption rose ${unitsRatio}× (${priorAvgUnits} → ${bill.billedUnits} ${unitLabel}).`
        );
      }
      if (calculation?.subsidyLostBecauseOverLimit) {
        reasons.push(
          `Usage exceeded the ${tariff?.subsidy_rule?.free_limit_units ?? 200} ${unitLabel} free-units limit.`
        );
      }
      if (billingDays > 34) {
        reasons.push(`Billing cycle was ${billingDays} days instead of 30 days.`);
      }
    } else {
      verdict = "BILL_CORRECT";
      confidence = "High";
      reasons.push(
        `Tariff calculation matches within tolerance (Billed ₹${billedAmount} vs Expected ₹${expectedAmount}).`
      );
      reasons.push("No meter mismatch, category error, or duplicate charges found.");
    }
  }

  // ------------------------------------------------------------------
  // Task 6: Evidence & Action Checklist + Utility-Specific Escalation
  // ------------------------------------------------------------------
  const complaintRecommended = verdict === "LIKELY_ERROR";
  const evidenceChecklist = buildChecklist(bill, meter, utilityType, complaintRecommended);
  const escalationLadder = buildEscalationLadder(utilityType, bill.utilityBoard);
  const { nextStepsTitle, nextSteps } = buildNextSteps(verdict, utilityType);

  return {
    utilityType,
    unitLabel,
    utilityMismatchWarning,
    verdict,
    confidence,
    reasons,
    tariff,
    calculation,
    billedAmount,
    expectedAmount,
    varianceRupees,
    variancePercent,
    checks,
    whyItRose: {
      hasIncrease,
      priorAvgAmount,
      priorAvgUnits,
      amountRatio,
      unitsRatio,
      drivers,
      plainSummary,
    },
    chronologicalHistory,
    evidenceChecklist,
    nextStepsTitle,
    nextSteps,
    complaintRecommended,
    escalationLadder,
    missingDataList,
    disclaimer: "This is a preliminary audit, not an official determination.",
  };
}

function buildPlainRiseSummary(
  utilityType: UtilityKind,
  unitLabel: "kWh" | "KL",
  bill: BillData,
  calc: BillCalculationResult | null,
  priorAvgUnits: number | null,
  priorAvgAmount: number | null,
  unitsRatio: number | null,
  amountRatio: number | null
): Record<LangCode, string> {
  if (bill.billedUnits === null || bill.billedAmount === null) {
    return {
      en: "We need your billed units and total amount before we can explain why the bill changed.",
      te: "బిల్లు ఎందుకు పెరిగిందో చెప్పడానికి ముందు బిల్ యూనిట్లు మరియు మొత్తం అవసరం.",
      hi: "बिल क्यों बढ़ा यह बताने के लिए पहले बिल की यूनिट्स और कुल राशि चाहिए।",
    };
  }
  if (priorAvgUnits === null || priorAvgAmount === null || unitsRatio === null || amountRatio === null) {
    return {
      en: `Your current ${utilityType} bill is ₹${bill.billedAmount} for ${bill.billedUnits} ${unitLabel}. Add 2–3 previous bills to compare what changed.`,
      te: `మీ ప్రస్తుత బిల్లు ${bill.billedUnits} ${unitLabel} కు ₹${bill.billedAmount}. తేడా చూడటానికి పాత బిల్లులను జత చేయండి.`,
      hi: `आपका वर्तमान बिल ${bill.billedUnits} ${unitLabel} के लिए ₹${bill.billedAmount} है। बदलाव देखने के लिए पिछले 2–3 बिल जोड़ें।`,
    };
  }

  const subsidyNoteEn = calc?.subsidyLostBecauseOverLimit
    ? ` Because you crossed 200 ${unitLabel}, the free-units benefit no longer applied, so the bill rose faster than your usage.`
    : amountRatio > unitsRatio * 1.2
    ? ` Crossing into a higher tariff slab made each extra ${unitLabel} cost more, so the amount rose faster than your usage.`
    : "";

  const subsidyNoteTe = calc?.subsidyLostBecauseOverLimit
    ? ` 200 ${unitLabel} దాటడం వల్ల ఉచిత యూనిట్ల రాయితీ వర్తించలేదు, అందుకే బిల్లు మరింత పెరిగింది.`
    : "";

  const subsidyNoteHi = calc?.subsidyLostBecauseOverLimit
    ? ` 200 ${unitLabel} से अधिक होने के कारण मुफ्त यूनिट्स की छूट नहीं मिली, इसलिए बिल ज़्यादा बढ़ा।`
    : "";

  return {
    en: `You used ${unitsRatio}× more ${utilityType} than usual (${priorAvgUnits} → ${bill.billedUnits} ${unitLabel}), and your bill rose from ₹${priorAvgAmount} to ₹${bill.billedAmount}.${subsidyNoteEn}`,
    te: `మీరు సాధారణం కంటే ${unitsRatio}× ఎక్కువ (${priorAvgUnits} → ${bill.billedUnits} ${unitLabel}) వాడారు. బిల్లు ₹${priorAvgAmount} నుండి ₹${bill.billedAmount} కు పెరిగింది.${subsidyNoteTe}`,
    hi: `आपने सामान्य से ${unitsRatio}× अधिक (${priorAvgUnits} → ${bill.billedUnits} ${unitLabel}) उपयोग किया, और बिल ₹${priorAvgAmount} से ₹${bill.billedAmount} हो गया।${subsidyNoteHi}`,
  };
}

function buildChecklist(
  bill: BillData,
  meter: MeterData,
  utilityType: UtilityKind,
  complaintRecommended: boolean
): EvidenceChecklistItem[] {
  const list: EvidenceChecklistItem[] = [
    {
      id: "curr_bill",
      document: "Current Bill Copy (PDF or Photo)",
      status: bill.billedAmount !== null && !bill.unreadableBill ? "Provided" : "Missing",
      whyItMatters: "Proves the billed units, slab charges, and bill number.",
    },
    {
      id: "consumer_id",
      document: utilityType === "water" ? "CAN / Consumer Account Number" : "USC / Service Connection Number",
      status: bill.consumerNo ? "Provided" : "Missing",
      whyItMatters: "Required by the utility desk to look up your billing ledger.",
    },
    {
      id: "meter_photo",
      document: "Meter Reading Photo with Date",
      status:
        meter.meterReadingActual !== null && !meter.photoBlurry ? "Provided" : "Missing",
      whyItMatters: "Proves actual consumption and catches over-reads or estimated bills.",
    },
    {
      id: "serial_photo",
      document: "Meter Serial Number Photo",
      status: meter.meterSerialPhysical ? "Provided" : "Optional",
      whyItMatters: "Confirms you are not being billed for a neighbour's meter.",
    },
    {
      id: "prior_bills",
      document: "Last 3–6 Months' Bills",
      status: bill.previousBills.length >= 2 ? "Provided" : "Missing",
      whyItMatters: "Establishes your normal household baseline.",
    },
  ];

  if (complaintRecommended) {
    list.push({
      id: "id_proof",
      document: "ID / Address Proof (if meter test requested)",
      status: "Optional",
      whyItMatters: "Needed only if you file a formal written meter-check or CGRF application.",
    });
    list.push({
      id: "prev_complaint",
      document: "Previous Complaint / Ticket Number (if any)",
      status: "Optional",
      whyItMatters: "Speeds up escalation if you already called the helpline.",
    });
  }

  return list;
}

function buildEscalationLadder(utilityType: UtilityKind, board: string | null): string[] {
  if (utilityType === "water") {
    return [
      "HMWSSB Customer Care Helpline (155313) — log a billing/meter dispute ticket",
      "Written complaint to the HMWSSB Section / Divisional Office with meter photo & acknowledgement",
      "HMWSSB Consumer Grievance Redressal Desk with 3–6 months' CAN bill history",
      "Neutral RTI application to the Public Information Officer (PIO) for meter-reading logs if unresolved",
    ];
  }
  const boardLabel = board ?? "TGSPDCL / TGNPDCL";
  return [
    `Call ${boardLabel} Toll-Free Helpline (1912) to register a billing complaint`,
    `Visit your local ${boardLabel} Customer Service Centre (CSC) with bill + meter photo`,
    `File a formal grievance with the Consumer Grievance Redressal Forum (CGRF)`,
    "File a neutral RTI request for meter-reading sheet / billing ledger if records are withheld",
    "Escalate to the Telangana Vidyut Ombudsman if CGRF does not resolve within the statutory window",
  ];
}

function buildNextSteps(
  verdict: VerdictCode,
  utilityType: UtilityKind
): { nextStepsTitle: string; nextSteps: string[] } {
  if (verdict === "LIKELY_ERROR") {
    return {
      nextStepsTitle: "Complaint Recommended — What To Do Next",
      nextSteps: [
        "Download the Complaint & Evidence Pack PDF below.",
        "Attach a clear photo of your meter showing both the reading and serial number.",
        "Submit via the helpline / Customer Service Centre and keep the complaint ticket number.",
      ],
    };
  }
  if (verdict === "CANNOT_VERIFY") {
    return {
      nextStepsTitle: "Cannot Verify Yet — How To Complete Audit",
      nextSteps: [
        "Upload a clearer photo of the bill or enter the missing units/amount manually.",
        "Add a current meter photo with today's date and 2–3 prior bills.",
      ],
    };
  }
  if (utilityType === "water") {
    return {
      nextStepsTitle: "No Complaint Needed — What You Can Do Next",
      nextSteps: [
        "No complaint needed: the water tariff calculation matches your billed KL.",
        "Run an overnight leak test: turn off all taps, note the meter at 10 PM and 6 AM to check for hidden leaks.",
        "Check toilet flush valves and overhead tank float valves for silent overflow.",
      ],
    };
  }
  return {
    nextStepsTitle: "No Complaint Needed — What You Can Do Next",
    nextSteps: [
      "No complaint needed: the tariff math and meter checks are consistent.",
      "Use the Appliance Detective sliders below to see how AC, geyser, or pump hours affect your slab.",
      "If you still suspect a faulty meter, you can request a paid meter-accuracy test at your Customer Service Centre.",
    ],
  };
}
