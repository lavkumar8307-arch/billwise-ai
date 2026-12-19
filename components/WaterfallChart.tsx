"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AuditInput, AuditResult } from "../lib/auditEngine";
import type { UiStrings } from "../lib/i18n";

interface WaterfallChartProps {
  audit: AuditResult;
  input: AuditInput;
  strings: UiStrings;
}

export default function WaterfallChart({
  audit,
  input,
  strings,
}: WaterfallChartProps) {
  const slabData = audit.expected.breakdown
    .filter((item) => item.amount !== null)
    .map((item) => ({
      name: item.label.length > 18 ? `${item.label.slice(0, 16)}…` : item.label,
      amount: item.amount ?? 0,
      units: item.unitsInSlab,
    }));

  const historyData = [
    ...input.previousBills.map((b) => ({
      month: b.billingMonth,
      amount: b.billedAmount,
      units: b.billedUnits,
    })),
    {
      month: input.billingMonth,
      amount: input.billedAmount,
      units: input.billedUnits,
    },
  ];

  const prevAvg =
    input.previousBills.length > 0
      ? Math.round(
          input.previousBills.reduce((s, b) => s + b.billedAmount, 0) /
            input.previousBills.length
        )
      : null;

  const pctChange =
    prevAvg && prevAvg > 0
      ? Math.round(((input.billedAmount - prevAvg) / prevAvg) * 100)
      : null;

  // Simple next-month estimate: blend of expected amount (or billed) and prior avg
  const nextMonthEstimate =
    audit.expectedAmount !== null
      ? Math.round((audit.expectedAmount + (prevAvg ?? audit.expectedAmount)) / 2)
      : prevAvg;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-slate-900">{strings.breakdownTitle}</h3>
        <div className="flex flex-wrap gap-2">
          {pctChange !== null && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                pctChange > 25
                  ? "bg-rose-50 text-rose-700"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {pctChange >= 0 ? `+${pctChange}%` : `${pctChange}%`} vs prior avg
            </span>
          )}
          {nextMonthEstimate !== null && (
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              Next Month Est.: ₹{nextMonthEstimate.toLocaleString("en-IN")}
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
          <p className="mb-3 text-xs font-semibold text-slate-600">
            Expected Tariff Slab Breakdown (INR)
          </p>
          <div className="h-56 w-full">
            {slabData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={slabData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#475569" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                  <Tooltip
                    formatter={(val) => [`₹${val}`, "Amount"]}
                    contentStyle={{
                      borderRadius: "10px",
                      borderColor: "#cbd5e1",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="amount" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl bg-white text-xs text-slate-500">
                Slab rates unconfirmed for this utility board.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
          <p className="mb-3 text-xs font-semibold text-slate-600">
            Monthly Bill History Comparison (INR)
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                <Tooltip
                  formatter={(val) => [`₹${val}`, "Billed"]}
                  contentStyle={{
                    borderRadius: "10px",
                    borderColor: "#cbd5e1",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="amount" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
