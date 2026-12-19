"use client";

import { useState } from "react";
import type { UtilityType } from "../lib/auditEngine";
import type { UiStrings } from "../lib/i18n";

interface ApplianceSlidersProps {
  utilityType: UtilityType;
  billedUnits: number;
  previousAvgUnits: number | null;
  strings: UiStrings;
}

export default function ApplianceSliders({
  utilityType,
  billedUnits,
  previousAvgUnits,
  strings,
}: ApplianceSlidersProps) {
  const [acHours, setAcHours] = useState(0);
  const [geyserHours, setGeyserHours] = useState(0);
  const [extraGuests, setExtraGuests] = useState(0);

  const unitLabel = utilityType === "electricity" ? "kWh" : "KL";
  const estimatedExtraUnits =
    utilityType === "electricity"
      ? acHours * 45 + geyserHours * 60 + extraGuests * 15
      : extraGuests * 4 + acHours * 2;

  const delta =
    previousAvgUnits !== null ? Math.round(billedUnits - previousAvgUnits) : null;

  const explainedPct =
    delta !== null && delta > 0
      ? Math.min(100, Math.round((estimatedExtraUnits / delta) * 100))
      : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{strings.applianceTitle}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{strings.applianceSub}</p>
        </div>
        {explainedPct !== null && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              explainedPct >= 75
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            Explains ~{explainedPct}% of increase
          </span>
        )}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700">
            <span>
              {utilityType === "electricity" ? "AC Usage (hrs/day)" : "Garden / Wash"}
            </span>
            <span className="text-indigo-700">{acHours}</span>
          </div>
          <input
            type="range"
            min={0}
            max={12}
            value={acHours}
            onChange={(e) => setAcHours(Number(e.target.value))}
            className="mt-2.5 w-full accent-indigo-600"
          />
        </div>

        {utilityType === "electricity" && (
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Geyser / Heater (hrs/day)</span>
              <span className="text-indigo-700">{geyserHours}</span>
            </div>
            <input
              type="range"
              min={0}
              max={6}
              value={geyserHours}
              onChange={(e) => setGeyserHours(Number(e.target.value))}
              className="mt-2.5 w-full accent-indigo-600"
            />
          </div>
        )}

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
          <div className="flex justify-between text-xs font-semibold text-slate-700">
            <span>Additional Household Members</span>
            <span className="text-indigo-700">{extraGuests}</span>
          </div>
          <input
            type="range"
            min={0}
            max={6}
            value={extraGuests}
            onChange={(e) => setExtraGuests(Number(e.target.value))}
            className="mt-2.5 w-full accent-indigo-600"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs">
        <span className="text-slate-700">
          Estimated appliance/seasonal addition:{" "}
          <strong className="text-indigo-700">
            +{estimatedExtraUnits} {unitLabel}
          </strong>
        </span>
        {delta !== null && (
          <span className="text-slate-700">
            Observed increase vs prior average:{" "}
            <strong className="text-slate-900">
              {delta >= 0 ? "+" : ""}
              {delta} {unitLabel}
            </strong>
          </span>
        )}
      </div>
    </div>
  );
}
