"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { UiStrings } from "../lib/i18n";
import type { BillData, FullAuditReport } from "../lib/verdictEngine";

interface WaterfallChartProps {
  report: FullAuditReport;
  bill: BillData;
  strings: UiStrings;
}

export default function WaterfallChart({
  report,
  bill,
  strings,
}: WaterfallChartProps) {
  const slabData = (report.calculation?.slabBreakdown ?? []).map((s) => ({
    name: s.label,
    amount: s.amount,
    units: s.unitsInSlab,
  }));

  // Chronological oldest -> newest, highlighting current bill
  const historyData = [
    ...report.chronologicalHistory.map((h) => ({
      month: h.billingMonth,
      amount: h.amount,
      units: h.units,
      isCurrent: false,
    })),
    {
      month: `${bill.billingMonth} (Now)`,
      amount: bill.billedAmount ?? 0,
      units: bill.billedUnits ?? 0,
      isCurrent: true,
    },
  ];

  const prevAvg = report.whyItRose.priorAvgAmount;
  const pctChange =
    prevAvg && prevAvg > 0 && bill.billedAmount !== null
      ? Math.round(((bill.billedAmount - prevAvg) / prevAvg) * 100)
      : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-slate-900">{strings.breakdownTitle}</h3>
        {pctChange !== null && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              pctChange > 25
                ? "bg-amber-50 text-amber-800"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {pctChange >= 0 ? `+${pctChange}%` : `${pctChange}%`} vs prior average
          </span>
        )}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
          <p className="mb-3 text-xs font-semibold text-slate-600">
            Expected Tariff Slab Breakdown (₹)
          </p>
          <div className="h-56 w-full">
            {slabData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={slabData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#475569" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                  <Tooltip
                    formatter={(val) => [`₹${val}`, "Slab Charge"]}
                    contentStyle={{ borderRadius: "10px", fontSize: "12px" }}
                  />
                  <Bar dataKey="amount" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl bg-white text-xs text-slate-500">
                Tariff unavailable for this board — cannot compute slab breakdown.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
          <p className="mb-3 text-xs font-semibold text-slate-600">
            Chronological History: Amount (₹ bars) &amp; Usage ({report.unitLabel} line)
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: "#0284c7" }}
                />
                <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px" }} />
                <Bar yAxisId="left" dataKey="amount" name="Amount (₹)" radius={[6, 6, 0, 0]}>
                  {historyData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.isCurrent ? "#4f46e5" : "#94a3b8"}
                    />
                  ))}
                </Bar>
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="units"
                  name={`Units (${report.unitLabel})`}
                  stroke="#0284c7"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
