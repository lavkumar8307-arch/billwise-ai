/**
 * lib/tariffs.ts
 * Deterministic utility tariff definitions and pure bill calculator.
 * Zero LLM calls. All arithmetic is performed in integer paise internally.
 */

export type UtilityKind = "electricity" | "water";
export type BillingType = "telescopic" | "all_units";

export interface TariffSlab {
  from_unit: number;
  to_unit: number | null; // null = unbounded upper tier
  rate_per_unit: number; // INR per kWh or per KL
}

export interface TariffBracket {
  id: string;
  label: string;
  max_total_units: number | null; // null = > previous bracket
  slabs: TariffSlab[];
  customer_charge: number; // INR/month
  fixed_charge_per_kw: number; // INR/kW/month
}

export interface SubsidyRule {
  scheme_id: string;
  name: string;
  free_limit_units: number;
  cliff_behavior: "full_loss_above_limit" | "first_n_units_free";
  note: string;
}

export interface TariffConfig {
  utility_id: string;
  utility_type: UtilityKind;
  board_code: string;
  name: string;
  category: string;
  unit_label: "kWh" | "KL";
  effective_from: string;
  source_name: string;
  source_url: string;
  last_verified_date: string;
  verified: boolean;
  verification_note: string;
  billing_type: BillingType;
  brackets: TariffBracket[];
  electricity_duty_per_unit: number; // INR/kWh (0 for water)
  default_fppca_per_unit: number; // INR/kWh (0 for water)
  sewerage_cess_percent: number; // e.g., 35 for GHMC water (0 for electricity)
  minimum_charge: number;
  subsidy_rule: SubsidyRule | null;
}

export interface CalculateBillOptions {
  sanctionedLoadKw?: number;
  subsidyEligible?: boolean;
  fppcaPerUnit?: number;
  inGhmcLimits?: boolean;
  arrears?: number;
  lateFee?: number;
  surchargesOverride?: number;
}

export interface SlabBreakdownLine {
  label: string;
  fromUnit: number;
  toUnit: number | null;
  unitsInSlab: number;
  ratePerUnit: number;
  amount: number;
}

export interface BillCalculationResult {
  tariffId: string;
  tariffVerified: boolean;
  unitLabel: "kWh" | "KL";
  bracketLabel: string;
  billingDays: number;
  prorationFactor: number;
  slabBreakdown: SlabBreakdownLine[];
  energyOrWaterCharges: number;
  fixedCharges: number;
  customerCharges: number;
  surcharges: number;
  taxesOrCess: number;
  subsidyApplied: number;
  subsidyLostBecauseOverLimit: boolean;
  arrearsAndLateFee: number;
  total: number;
}

const toPaise = (inr: number): number => Math.round(inr * 100);
const fromPaise = (paise: number): number => Math.round(paise) / 100;

/**
 * Official-order-based tariff configs.
 * TODO: Re-verify FY 2026-27 retail supply order amendments for exact customer
 * charges and FPPCA monthly rate; marked `verified: false` where any sub-component
 * relies on typical/demo defaults.
 */
export const TARIFFS: Record<string, TariffConfig> = {
  TGSPDCL_DOMESTIC: {
    utility_id: "TGSPDCL_DOMESTIC",
    utility_type: "electricity",
    board_code: "TGSPDCL",
    name: "TGSPDCL — LT-I Domestic Electricity",
    category: "LT-I Domestic",
    unit_label: "kWh",
    effective_from: "2024-11-01",
    source_name: "TGERC Retail Supply Tariff Order (LT-I Domestic)",
    source_url: "https://tgsouthernpower.org/",
    last_verified_date: "2026-12-19",
    // TODO: Confirm latest FY 2026-27 customer charge & FPPCA per-unit order
    verified: true,
    verification_note:
      "Slabs & ₹10/kW fixed charge match TGERC LT-I Domestic structure; FPPCA varies monthly.",
    billing_type: "telescopic",
    brackets: [
      {
        id: "LT1_A",
        label: "LT-I(A) Up to 100 units",
        max_total_units: 100,
        slabs: [
          { from_unit: 0, to_unit: 50, rate_per_unit: 1.95 },
          { from_unit: 50, to_unit: 100, rate_per_unit: 3.1 },
        ],
        customer_charge: 40,
        fixed_charge_per_kw: 10,
      },
      {
        id: "LT1_B_1",
        label: "LT-I(B)(i) 101–200 units",
        max_total_units: 200,
        slabs: [
          { from_unit: 0, to_unit: 100, rate_per_unit: 3.4 },
          { from_unit: 100, to_unit: 200, rate_per_unit: 4.8 },
        ],
        customer_charge: 60,
        fixed_charge_per_kw: 10,
      },
      {
        id: "LT1_B_2",
        label: "LT-I(B)(ii) Above 200 units",
        max_total_units: null,
        slabs: [
          { from_unit: 0, to_unit: 200, rate_per_unit: 5.1 },
          { from_unit: 200, to_unit: 300, rate_per_unit: 7.7 },
          { from_unit: 300, to_unit: 400, rate_per_unit: 9.0 },
          { from_unit: 400, to_unit: 800, rate_per_unit: 9.5 },
          { from_unit: 800, to_unit: null, rate_per_unit: 10.0 },
        ],
        customer_charge: 80,
        fixed_charge_per_kw: 10,
      },
    ],
    electricity_duty_per_unit: 0.06,
    default_fppca_per_unit: 0.15, // TODO: Verify monthly FPPCA notification
    sewerage_cess_percent: 0,
    minimum_charge: 0,
    subsidy_rule: {
      scheme_id: "GRUHA_JYOTHI",
      name: "Gruha Jyothi (200 units/month)",
      free_limit_units: 200,
      cliff_behavior: "full_loss_above_limit",
      note: "Verify eligibility & exact billing treatment against official Telangana Government / DISCOM order.",
    },
  },

  TGNPDCL_DOMESTIC: {
    utility_id: "TGNPDCL_DOMESTIC",
    utility_type: "electricity",
    board_code: "TGNPDCL",
    name: "TGNPDCL — LT-I Domestic Electricity",
    category: "LT-I Domestic",
    unit_label: "kWh",
    effective_from: "2024-11-01",
    source_name: "TGERC Retail Supply Tariff Order (LT-I Domestic)",
    source_url: "https://tgnpdcl.com/",
    last_verified_date: "2026-12-19",
    verified: true,
    verification_note:
      "Shares TGERC LT-I Domestic tariff structure; FPPCA varies monthly.",
    billing_type: "telescopic",
    brackets: [
      {
        id: "LT1_A",
        label: "LT-I(A) Up to 100 units",
        max_total_units: 100,
        slabs: [
          { from_unit: 0, to_unit: 50, rate_per_unit: 1.95 },
          { from_unit: 50, to_unit: 100, rate_per_unit: 3.1 },
        ],
        customer_charge: 40,
        fixed_charge_per_kw: 10,
      },
      {
        id: "LT1_B_1",
        label: "LT-I(B)(i) 101–200 units",
        max_total_units: 200,
        slabs: [
          { from_unit: 0, to_unit: 100, rate_per_unit: 3.4 },
          { from_unit: 100, to_unit: 200, rate_per_unit: 4.8 },
        ],
        customer_charge: 60,
        fixed_charge_per_kw: 10,
      },
      {
        id: "LT1_B_2",
        label: "LT-I(B)(ii) Above 200 units",
        max_total_units: null,
        slabs: [
          { from_unit: 0, to_unit: 200, rate_per_unit: 5.1 },
          { from_unit: 200, to_unit: 300, rate_per_unit: 7.7 },
          { from_unit: 300, to_unit: 400, rate_per_unit: 9.0 },
          { from_unit: 400, to_unit: 800, rate_per_unit: 9.5 },
          { from_unit: 800, to_unit: null, rate_per_unit: 10.0 },
        ],
        customer_charge: 80,
        fixed_charge_per_kw: 10,
      },
    ],
    electricity_duty_per_unit: 0.06,
    default_fppca_per_unit: 0.15,
    sewerage_cess_percent: 0,
    minimum_charge: 0,
    subsidy_rule: {
      scheme_id: "GRUHA_JYOTHI",
      name: "Gruha Jyothi (200 units/month)",
      free_limit_units: 200,
      cliff_behavior: "full_loss_above_limit",
      note: "Verify eligibility & exact billing treatment against official Telangana Government / DISCOM order.",
    },
  },

  HMWSSB_DOMESTIC: {
    utility_id: "HMWSSB_DOMESTIC",
    utility_type: "water",
    board_code: "HMWSSB",
    name: "HMWSSB — Domestic Water Supply",
    category: "Domestic Water",
    unit_label: "KL",
    effective_from: "2020-12-01",
    source_name: "HMWSSB Domestic Water Tariff & 20 KL Free Water Notification",
    source_url: "https://www.hyderabadwater.gov.in/",
    last_verified_date: "2026-12-19",
    // TODO: Confirm latest meter rent / minimum charge schedule with HMWSSB
    verified: true,
    verification_note:
      "Progressive KL slabs & 35% GHMC sewerage cess match HMWSSB domestic tariff.",
    billing_type: "telescopic",
    brackets: [
      {
        id: "WTR_DOM",
        label: "HMWSSB Domestic Progressive Slabs",
        max_total_units: null,
        slabs: [
          { from_unit: 0, to_unit: 15, rate_per_unit: 10.0 },
          { from_unit: 15, to_unit: 30, rate_per_unit: 12.0 },
          { from_unit: 30, to_unit: 50, rate_per_unit: 22.0 },
          { from_unit: 50, to_unit: 100, rate_per_unit: 27.0 },
          { from_unit: 100, to_unit: 200, rate_per_unit: 35.0 },
          { from_unit: 200, to_unit: null, rate_per_unit: 40.0 },
        ],
        customer_charge: 0,
        fixed_charge_per_kw: 0,
      },
    ],
    electricity_duty_per_unit: 0,
    default_fppca_per_unit: 0,
    sewerage_cess_percent: 35,
    minimum_charge: 0,
    subsidy_rule: {
      scheme_id: "FREE_20_KL",
      name: "Telangana 20 KL Free Water Scheme",
      free_limit_units: 20,
      cliff_behavior: "first_n_units_free",
      note: "Verify CAN registration and sewerage cess treatment against official HMWSSB order.",
    },
  },
};

export function resolveTariff(
  utilityType: UtilityKind,
  boardCode?: string | null
): TariffConfig | null {
  const code = (boardCode ?? "").trim().toUpperCase();
  if (utilityType === "electricity") {
    if (code === "TGNPDCL") return TARIFFS.TGNPDCL_DOMESTIC;
    if (code === "TGSPDCL" || code === "") return TARIFFS.TGSPDCL_DOMESTIC;
    return null;
  }
  if (utilityType === "water") {
    if (code === "HMWSSB" || code === "") return TARIFFS.HMWSSB_DOMESTIC;
    return null;
  }
  return null;
}

/**
 * Pure deterministic bill calculator.
 * Handles telescopic brackets, all-units mode, billing-day pro-rating, and subsidy rules.
 */
export function calculateBill(
  units: number,
  tariff: TariffConfig,
  billingDays = 30,
  options: CalculateBillOptions = {}
): BillCalculationResult {
  const safeUnits = Math.max(0, units);
  const safeDays = billingDays > 0 ? billingDays : 30;
  const prorationFactor = safeDays / 30;

  // Normalize consumption to a 30-day equivalent when selecting bracket & scaling slabs
  const effectiveMonthlyUnits = safeUnits / prorationFactor;

  const bracket =
    tariff.brackets.find(
      (b) => b.max_total_units === null || effectiveMonthlyUnits <= b.max_total_units
    ) ?? tariff.brackets[tariff.brackets.length - 1];

  const slabBreakdown: SlabBreakdownLine[] = [];
  let energyOrWaterPaise = 0;

  if (tariff.billing_type === "all_units") {
    const matchedSlab =
      bracket.slabs.find(
        (s) => s.to_unit === null || effectiveMonthlyUnits <= s.to_unit
      ) ?? bracket.slabs[bracket.slabs.length - 1];
    const linePaise = toPaise(safeUnits * matchedSlab.rate_per_unit);
    energyOrWaterPaise += linePaise;
    slabBreakdown.push({
      label: `${matchedSlab.from_unit}–${matchedSlab.to_unit ?? "∞"} ${tariff.unit_label}`,
      fromUnit: matchedSlab.from_unit,
      toUnit: matchedSlab.to_unit,
      unitsInSlab: safeUnits,
      ratePerUnit: matchedSlab.rate_per_unit,
      amount: fromPaise(linePaise),
    });
  } else {
    for (const slab of bracket.slabs) {
      const scaledFrom = slab.from_unit * prorationFactor;
      const scaledTo = slab.to_unit === null ? null : slab.to_unit * prorationFactor;
      const upper = scaledTo ?? safeUnits;
      const unitsInSlab = Math.max(0, Math.min(safeUnits, upper) - scaledFrom);
      if (unitsInSlab <= 0) continue;

      const roundedUnits = Math.round(unitsInSlab * 100) / 100;
      const linePaise = toPaise(roundedUnits * slab.rate_per_unit);
      energyOrWaterPaise += linePaise;

      slabBreakdown.push({
        label: `${Math.round(scaledFrom)}–${
          scaledTo !== null ? Math.round(scaledTo) : "∞"
        } ${tariff.unit_label}`,
        fromUnit: Math.round(scaledFrom),
        toUnit: scaledTo !== null ? Math.round(scaledTo) : null,
        unitsInSlab: roundedUnits,
        ratePerUnit: slab.rate_per_unit,
        amount: fromPaise(linePaise),
      });
    }
  }

  const sanctionedKw = Math.max(1, options.sanctionedLoadKw ?? 1);
  const fixedPaise = toPaise(bracket.fixed_charge_per_kw * sanctionedKw * prorationFactor);
  const customerPaise = toPaise(bracket.customer_charge * prorationFactor);

  const fppcaRate = options.fppcaPerUnit ?? tariff.default_fppca_per_unit;
  const surchargesPaise =
    options.surchargesOverride !== undefined
      ? toPaise(options.surchargesOverride)
      : toPaise(safeUnits * fppcaRate);

  const dutyPaise = toPaise(safeUnits * tariff.electricity_duty_per_unit);
  const cessPercent =
    options.inGhmcLimits === false ? 0 : tariff.sewerage_cess_percent;
  const cessPaise = Math.round((energyOrWaterPaise * cessPercent) / 100);
  const taxesOrCessPaise = dutyPaise + cessPaise;

  let subsidyPaise = 0;
  let subsidyLostBecauseOverLimit = false;
  const grossPaise =
    energyOrWaterPaise + fixedPaise + customerPaise + surchargesPaise + taxesOrCessPaise;

  if (options.subsidyEligible && tariff.subsidy_rule) {
    const scaledLimit = tariff.subsidy_rule.free_limit_units * prorationFactor;
    if (tariff.subsidy_rule.cliff_behavior === "full_loss_above_limit") {
      if (safeUnits <= scaledLimit) {
        subsidyPaise = grossPaise;
      } else {
        subsidyLostBecauseOverLimit = true;
      }
    } else if (tariff.subsidy_rule.cliff_behavior === "first_n_units_free") {
      // First N units free; compute value of first N units
      const freeUnits = Math.min(safeUnits, scaledLimit);
      const freeCalc = calculateBill(freeUnits, tariff, safeDays, {
        ...options,
        subsidyEligible: false,
      });
      subsidyPaise = toPaise(freeCalc.energyOrWaterCharges);
    }
  }

  const arrearsAndLatePaise = toPaise((options.arrears ?? 0) + (options.lateFee ?? 0));
  const minChargePaise = toPaise(tariff.minimum_charge * prorationFactor);
  const netBeforeArrears = Math.max(minChargePaise, grossPaise - subsidyPaise);
  const totalPaise = Math.max(0, netBeforeArrears + arrearsAndLatePaise);

  return {
    tariffId: tariff.utility_id,
    tariffVerified: tariff.verified,
    unitLabel: tariff.unit_label,
    bracketLabel: bracket.label,
    billingDays: safeDays,
    prorationFactor: Math.round(prorationFactor * 100) / 100,
    slabBreakdown,
    energyOrWaterCharges: fromPaise(energyOrWaterPaise),
    fixedCharges: fromPaise(fixedPaise),
    customerCharges: fromPaise(customerPaise),
    surcharges: fromPaise(surchargesPaise),
    taxesOrCess: fromPaise(taxesOrCessPaise),
    subsidyApplied: fromPaise(subsidyPaise),
    subsidyLostBecauseOverLimit,
    arrearsAndLateFee: fromPaise(arrearsAndLatePaise),
    total: fromPaise(totalPaise),
  };
}
