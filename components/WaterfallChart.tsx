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

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-sm font-bold text-slate-900">{strings.breakdownTitle}</h3>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">
            Expected Tariff Slab Breakdown (INR)
          </p>
          <div className="h-56 w-full">
            {slabData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={slabData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-500">
                Slab rates unconfirmed for this utility board.
              </div>
            )}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">
            Monthly Bill History Comparison (INR)
          </p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={historyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="amount" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
