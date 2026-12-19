import type { AuditInput } from "./auditEngine";

export interface SyntheticPreset {
  id: string;
  title: string;
  badge: string;
  description: string;
  input: AuditInput;
}

export const SYNTHETIC_PRESETS: SyntheticPreset[] = [
  {
    id: "tgspdcl-meter-mismatch",
    title: "TGSPDCL Electricity — Doubled Bill & Meter Mismatch",
    badge: "Billing Error",
    description:
      "Billed for 340 kWh (₹2,840) in Hyderabad, but the physical meter photo shows 10,210 vs billed 10,340.",
    input: {
      utilityType: "electricity",
      utilityBoard: "TGSPDCL",
      district: "Hyderabad",
      pinCode: "500081",
      consumerNo: "USC-104829310",
      meterSerial: "TG-EL-88421",
      meterSerialOnBill: "TG-EL-88421",
      meterSerialPhysical: "TG-EL-88421",
      previousReading: 10000,
      currentReadingBilled: 10340,
      meterReadingActual: 10210,
      billedUnits: 340,
      isEstimated: false,
      billedAmount: 2840,
      billingMonth: "2026-11",
      paymentLinks: ["https://tgsouthernpower.org/"],
      confidenceScore: 0.96,
      previousBills: [
        { billingMonth: "2026-08", billedUnits: 162, billedAmount: 1040 },
        { billingMonth: "2026-09", billedUnits: 155, billedAmount: 980 },
        { billingMonth: "2026-10", billedUnits: 168, billedAmount: 1090 },
      ],
      gruhaJyothiRegistered: false,
      surchargesOnBill: { fppca: 45, trueUp: 0, lateFee: 0 },
    },
  },
  {
    id: "tgspdcl-slab-cliff",
    title: "TGSPDCL Electricity — Legitimate Slab Cliff (Summer AC)",
    badge: "Consumer Protection",
    description:
      "Usage rose from 185 to 265 kWh in Rangareddy, crossing the 200-unit tariff tier. Meter reading matches.",
    input: {
      utilityType: "electricity",
      utilityBoard: "TGSPDCL",
      district: "Rangareddy",
      pinCode: "500075",
      consumerNo: "USC-209114502",
      meterSerial: "TG-EL-55210",
      meterSerialOnBill: "TG-EL-55210",
      meterSerialPhysical: "TG-EL-55210",
      previousReading: 4200,
      currentReadingBilled: 4465,
      meterReadingActual: 4465,
      billedUnits: 265,
      isEstimated: false,
      billedAmount: 1915,
      billingMonth: "2026-05",
      paymentLinks: ["https://tgsouthernpower.org/"],
      confidenceScore: 0.95,
      previousBills: [
        { billingMonth: "2026-02", billedUnits: 150, billedAmount: 920 },
        { billingMonth: "2026-03", billedUnits: 172, billedAmount: 1110 },
        { billingMonth: "2026-04", billedUnits: 185, billedAmount: 1210 },
      ],
      gruhaJyothiRegistered: false,
      surchargesOnBill: { fppca: 30, trueUp: 0, lateFee: 0 },
    },
  },
  {
    id: "hmwssb-water-spike",
    title: "HMWSSB Water — Sudden KL Spike (Needs Verification)",
    badge: "Water Audit",
    description:
      "Hyderabad domestic water bill jumped from 18 KL to 48 KL (₹1,950). Checks slab tariff & historical anomaly.",
    input: {
      utilityType: "water",
      utilityBoard: "HMWSSB",
      district: "Hyderabad",
      pinCode: "500034",
      consumerNo: "CAN-61290441",
      meterSerial: "HM-W-33109",
      meterSerialOnBill: "HM-W-33109",
      meterSerialPhysical: "HM-W-33109",
      previousReading: 810,
      currentReadingBilled: 858,
      meterReadingActual: 858,
      billedUnits: 48,
      isEstimated: false,
      billedAmount: 1950,
      billingMonth: "2026-11",
      paymentLinks: ["https://www.hyderabadwater.gov.in/"],
      confidenceScore: 0.94,
      previousBills: [
        { billingMonth: "2026-08", billedUnits: 17, billedAmount: 420 },
        { billingMonth: "2026-09", billedUnits: 18, billedAmount: 440 },
        { billingMonth: "2026-10", billedUnits: 18, billedAmount: 440 },
      ],
      freeWaterSchemeRegistered: false,
      surchargesOnBill: { lateFee: 0 },
    },
  },
];
