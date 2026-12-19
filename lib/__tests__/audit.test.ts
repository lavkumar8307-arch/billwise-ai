import test from "node:test";
import assert from "node:assert/strict";
import { calculateBill, TARIFFS } from "../tariffs.ts";
import { evaluateAudit, type BillData } from "../verdictEngine.ts";

function baseElectricityBill(overrides: Partial<BillData> = {}): BillData {
  return {
    utilityType: "electricity",
    utilityBoard: "TGSPDCL",
    district: "Hyderabad",
    consumerNo: "USC-104829310",
    billingMonth: "2026-05",
    billingDays: 30,
    billReadingDate: "2026-05-01",
    previousReading: 4000,
    currentReadingBilled: 4160,
    billedUnits: 160,
    billedAmount: 697.6,
    readingType: "actual",
    meterSerialOnBill: "TG-EL-55210",
    sanctionedLoadKw: 1,
    subsidyEligible: false,
    previousBills: [
      { billingMonth: "2026-02", units: 145, amount: 610 },
      { billingMonth: "2026-03", units: 152, amount: 650 },
      { billingMonth: "2026-04", units: 158, amount: 685 },
    ],
    ...overrides,
  };
}

test("calculateBill: TGSPDCL telescopic LT-I(B)(i) 160 units", () => {
  const res = calculateBill(160, TARIFFS.TGSPDCL_DOMESTIC, 30, {
    sanctionedLoadKw: 1,
  });
  // 100*3.40 + 60*4.80 = 340 + 288 = 628 energy
  // fixed=10, customer=60, fppca=160*0.15=24, duty=160*0.06=9.60 => 731.60
  assert.equal(res.energyOrWaterCharges, 628);
  assert.equal(res.fixedCharges, 10);
  assert.equal(res.customerCharges, 60);
  assert.equal(res.total, 731.6);
});

test("calculateBill: Gruha Jyothi zero-bill <= 200 units and lost > 200 units", () => {
  const under = calculateBill(180, TARIFFS.TGSPDCL_DOMESTIC, 30, {
    subsidyEligible: true,
  });
  assert.equal(under.total, 0);
  assert.equal(under.subsidyLostBecauseOverLimit, false);

  const over = calculateBill(210, TARIFFS.TGSPDCL_DOMESTIC, 30, {
    subsidyEligible: true,
  });
  assert.equal(over.subsidyLostBecauseOverLimit, true);
  assert.ok(over.total > 1000);
});

test("calculateBill: HMWSSB water 45 KL with 35% GHMC sewerage cess", () => {
  const res = calculateBill(45, TARIFFS.HMWSSB_DOMESTIC, 30, {
    inGhmcLimits: true,
  });
  // 15*10 + 15*12 + 15*22 = 150 + 180 + 330 = 660; 35% cess = 231 => 891
  assert.equal(res.energyOrWaterCharges, 660);
  assert.equal(res.taxesOrCess, 231);
  assert.equal(res.total, 891);
});

test("verdict: BILL_CORRECT when math matches within tolerance and no anomalies", () => {
  const calc = calculateBill(160, TARIFFS.TGSPDCL_DOMESTIC, 30);
  const report = evaluateAudit(
    baseElectricityBill({ billedAmount: calc.total }),
    { meterReadingActual: 4160, meterPhotoDate: "2026-05-01", meterSerialPhysical: "TG-EL-55210" }
  );
  assert.equal(report.verdict, "BILL_CORRECT");
  assert.equal(report.complaintRecommended, false);
});

test("verdict: LIKELY_ERROR when meter reading is lower than billed reading", () => {
  const calc = calculateBill(340, TARIFFS.TGSPDCL_DOMESTIC, 30);
  const report = evaluateAudit(
    baseElectricityBill({
      billedUnits: 340,
      currentReadingBilled: 4340,
      billedAmount: calc.total,
    }),
    { meterReadingActual: 4210, meterPhotoDate: "2026-05-05", meterSerialPhysical: "TG-EL-55210" }
  );
  assert.equal(report.verdict, "LIKELY_ERROR");
  assert.equal(report.complaintRecommended, true);
  assert.equal(report.checks.find((c) => c.id === "meter_check")?.badge, "FLAG");
});

test("verdict: EXPLAINED_BUT_HIGH when bill doubled due to summer AC + slab jump, math is right", () => {
  const calc = calculateBill(320, TARIFFS.TGSPDCL_DOMESTIC, 30);
  const report = evaluateAudit(
    baseElectricityBill({
      billedUnits: 320,
      currentReadingBilled: 4320,
      billedAmount: calc.total,
    }),
    { meterReadingActual: 4330, meterPhotoDate: "2026-05-03", meterSerialPhysical: "TG-EL-55210" }
  );
  assert.equal(report.verdict, "EXPLAINED_BUT_HIGH");
  assert.equal(report.complaintRecommended, false);
  assert.ok(report.whyItRose.drivers.length > 0);
});

test("verdict: CANNOT_VERIFY when tariff is unavailable or bill is unreadable", () => {
  const unknownBoard = evaluateAudit(
    baseElectricityBill({ utilityBoard: "UNKNOWN_MUNICIPAL_BOARD" })
  );
  assert.equal(unknownBoard.verdict, "CANNOT_VERIFY");
  assert.equal(unknownBoard.complaintRecommended, false);

  const blurry = evaluateAudit(baseElectricityBill({ unreadableBill: true }));
  assert.equal(blurry.verdict, "CANNOT_VERIFY");
});

test("water isolation: water audit never leaks electricity terms", () => {
  const calc = calculateBill(45, TARIFFS.HMWSSB_DOMESTIC, 30, { inGhmcLimits: true });
  const report = evaluateAudit({
    utilityType: "water",
    utilityBoard: "HMWSSB",
    district: "Hyderabad",
    consumerNo: "CAN-61290441",
    billingMonth: "2026-11",
    billingDays: 30,
    previousReading: 810,
    currentReadingBilled: 855,
    billedUnits: 45,
    billedAmount: calc.total,
    previousBills: [
      { billingMonth: "2026-09", units: 18, amount: 250 },
      { billingMonth: "2026-10", units: 18, amount: 250 },
    ],
  });
  const serialized = JSON.stringify(report);
  assert.equal(serialized.includes("TGSPDCL"), false);
  assert.equal(serialized.includes("Gruha Jyothi"), false);
  assert.equal(serialized.includes("FPPCA"), false);
  assert.equal(serialized.includes("1912"), false);
});
