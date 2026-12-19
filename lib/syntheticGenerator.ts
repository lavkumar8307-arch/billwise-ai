import { calculateBill, TARIFFS } from "./tariffs";
import type { BillData, MeterData } from "./verdictEngine";

export interface DemoScenario {
  id: string;
  title: string;
  utilityType: "electricity" | "water";
  expectedVerdictLabel: string;
  badgeTone: "red" | "green" | "amber" | "grey";
  description: string;
  bill: BillData;
  meter: MeterData;
}

const errCalc = calculateBill(340, TARIFFS.TGSPDCL_DOMESTIC, 30, { sanctionedLoadKw: 1 });
const correctCalc = calculateBill(185, TARIFFS.TGSPDCL_DOMESTIC, 30, { sanctionedLoadKw: 1 });
const cliffCalc = calculateBill(225, TARIFFS.TGSPDCL_DOMESTIC, 30, {
  sanctionedLoadKw: 1,
  subsidyEligible: true,
});
const longCycleCalc = calculateBill(280, TARIFFS.TGSPDCL_DOMESTIC, 46, {
  sanctionedLoadKw: 1,
});
const waterCalc = calculateBill(48, TARIFFS.HMWSSB_DOMESTIC, 30, {
  inGhmcLimits: true,
});

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "tgspdcl-meter-error",
    title: "1. Real Billing Error — Meter Over-Read",
    utilityType: "electricity",
    expectedVerdictLabel: "Likely Error",
    badgeTone: "red",
    description:
      "Billed for 340 kWh (reading 10,340), but physical meter photo shows 10,210.",
    bill: {
      utilityType: "electricity",
      utilityBoard: "TGSPDCL",
      district: "Hyderabad",
      pinCode: "500081",
      consumerNo: "USC-104829310",
      consumerNameMasked: "R*** K***",
      tariffCategory: "LT-I Domestic",
      billingMonth: "2026-11",
      billingDays: 30,
      billReadingDate: "2026-11-01",
      previousReading: 10000,
      currentReadingBilled: 10340,
      billedUnits: 340,
      billedAmount: Math.round(errCalc.total + 320),
      readingType: "actual",
      meterSerialOnBill: "TG-EL-88421",
      sanctionedLoadKw: 1,
      subsidyEligible: false,
      previousBills: [
        { billingMonth: "2026-08", units: 162, amount: 740 },
        { billingMonth: "2026-09", units: 155, amount: 690 },
        { billingMonth: "2026-10", units: 168, amount: 780 },
      ],
    },
    meter: {
      meterReadingActual: 10210,
      meterPhotoDate: "2026-11-04",
      meterSerialPhysical: "TG-EL-88421",
    },
  },
  {
    id: "tgspdcl-correct-summer",
    title: "2. Bill Is Correct — Summer AC Usage",
    utilityType: "electricity",
    expectedVerdictLabel: "Bill Correct",
    badgeTone: "green",
    description:
      "Usage rose slightly to 185 kWh in May. Meter & tariff math match — no complaint needed.",
    bill: {
      utilityType: "electricity",
      utilityBoard: "TGSPDCL",
      district: "Hyderabad",
      pinCode: "500075",
      consumerNo: "USC-209114502",
      consumerNameMasked: "S*** D***",
      tariffCategory: "LT-I Domestic",
      billingMonth: "2026-05",
      billingDays: 30,
      billReadingDate: "2026-05-01",
      previousReading: 4200,
      currentReadingBilled: 4385,
      billedUnits: 185,
      billedAmount: correctCalc.total,
      readingType: "actual",
      meterSerialOnBill: "TG-EL-55210",
      sanctionedLoadKw: 1,
      subsidyEligible: false,
      previousBills: [
        { billingMonth: "2026-02", units: 155, amount: 695 },
        { billingMonth: "2026-03", units: 165, amount: 760 },
        { billingMonth: "2026-04", units: 172, amount: 805 },
      ],
    },
    meter: {
      meterReadingActual: 4392,
      meterPhotoDate: "2026-05-02",
      meterSerialPhysical: "TG-EL-55210",
    },
  },
  {
    id: "tgspdcl-slab-cliff",
    title: "3. Slab Cliff & Subsidy Loss (>200 Units)",
    utilityType: "electricity",
    expectedVerdictLabel: "Explained High",
    badgeTone: "amber",
    description:
      "Crossed 200 units (185 → 225 kWh). Gruha Jyothi zero-bill benefit was lost, jumping the bill.",
    bill: {
      utilityType: "electricity",
      utilityBoard: "TGSPDCL",
      district: "Rangareddy",
      pinCode: "500075",
      consumerNo: "USC-309881204",
      consumerNameMasked: "A*** R***",
      tariffCategory: "LT-I Domestic",
      billingMonth: "2026-05",
      billingDays: 30,
      billReadingDate: "2026-05-01",
      previousReading: 2100,
      currentReadingBilled: 2325,
      billedUnits: 225,
      billedAmount: cliffCalc.total,
      readingType: "actual",
      meterSerialOnBill: "TG-EL-19402",
      sanctionedLoadKw: 1,
      subsidyEligible: true,
      previousBills: [
        { billingMonth: "2026-02", units: 175, amount: 0 },
        { billingMonth: "2026-03", units: 182, amount: 0 },
        { billingMonth: "2026-04", units: 188, amount: 0 },
      ],
    },
    meter: {
      meterReadingActual: 2331,
      meterPhotoDate: "2026-05-02",
      meterSerialPhysical: "TG-EL-19402",
    },
  },
  {
    id: "tgspdcl-long-cycle",
    title: "4. Longer Billing Period (46 Days)",
    utilityType: "electricity",
    expectedVerdictLabel: "Explained High",
    badgeTone: "amber",
    description:
      "Bill covers 46 days instead of 30. Tariff is pro-rated accurately — explains why total rose.",
    bill: {
      utilityType: "electricity",
      utilityBoard: "TGSPDCL",
      district: "Hyderabad",
      pinCode: "500032",
      consumerNo: "USC-441029381",
      consumerNameMasked: "M*** P***",
      tariffCategory: "LT-I Domestic",
      billingMonth: "2026-06",
      billingDays: 46,
      billReadingDate: "2026-06-16",
      previousReading: 6100,
      currentReadingBilled: 6380,
      billedUnits: 280,
      billedAmount: longCycleCalc.total,
      readingType: "actual",
      meterSerialOnBill: "TG-EL-77312",
      sanctionedLoadKw: 1,
      subsidyEligible: false,
      previousBills: [
        { billingMonth: "2026-03", units: 175, amount: 820 },
        { billingMonth: "2026-04", units: 180, amount: 855 },
        { billingMonth: "2026-05", units: 185, amount: 890 },
      ],
    },
    meter: {
      meterReadingActual: 6385,
      meterPhotoDate: "2026-06-17",
      meterSerialPhysical: "TG-EL-77312",
    },
  },
  {
    id: "hmwssb-water-leak",
    title: "5. Water Bill — Suspected Night Leak",
    utilityType: "water",
    expectedVerdictLabel: "Explained High",
    badgeTone: "amber",
    description:
      "HMWSSB usage jumped 18 → 48 KL. Water tariff & 35% GHMC cess match; includes leak test guide.",
    bill: {
      utilityType: "water",
      utilityBoard: "HMWSSB",
      district: "Hyderabad",
      pinCode: "500034",
      consumerNo: "CAN-61290441",
      consumerNameMasked: "K*** V***",
      tariffCategory: "Domestic Water",
      billingMonth: "2026-11",
      billingDays: 30,
      billReadingDate: "2026-11-01",
      previousReading: 810,
      currentReadingBilled: 858,
      billedUnits: 48,
      billedAmount: waterCalc.total,
      readingType: "actual",
      meterSerialOnBill: "HM-W-33109",
      previousBills: [
        { billingMonth: "2026-08", units: 17, amount: 240 },
        { billingMonth: "2026-09", units: 18, amount: 255 },
        { billingMonth: "2026-10", units: 18, amount: 255 },
      ],
    },
    meter: {
      meterReadingActual: 860,
      meterPhotoDate: "2026-11-02",
      meterSerialPhysical: "HM-W-33109",
    },
  },
  {
    id: "messy-cannot-verify",
    title: "6. Blurry Photo / Missing Municipal Tariff",
    utilityType: "water",
    expectedVerdictLabel: "Cannot Verify",
    badgeTone: "grey",
    description:
      "Municipal water authority not in tariff database & photo blurry — refuses to guess or accuse.",
    bill: {
      utilityType: "water",
      utilityBoard: "Karimnagar Municipality",
      district: "Karimnagar",
      pinCode: "505001",
      consumerNo: null,
      billingMonth: "2026-11",
      billingDays: 30,
      previousReading: null,
      currentReadingBilled: null,
      billedUnits: 32,
      billedAmount: 650,
      unreadableBill: true,
      previousBills: [],
    },
    meter: {
      meterReadingActual: null,
      photoBlurry: true,
    },
  },
];
