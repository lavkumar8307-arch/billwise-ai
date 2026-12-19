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

  // Simple transparent monthly estimates:
  // 1.5T AC ~1.5 kWh/hr * 30 days = 45 kWh per daily hr
  // Geyser ~2.0 kWh/hr * 30 days = 60 kWh per daily hr
  // Water: ~4 KL/month per additional person or heavy pump/garden use
  const estimatedExtraUnits =
    utilityType === "electricity"
      ? acHours * 45 + geyserHours * 60 + extraGuests * 15
      : extraGuests * 4 + acHours * 2;

  const delta =
    previousAvgUnits !== null ? Math.round(billedUnits - previousAvgUnits) : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-sm font-bold text-slate-900">{strings.applianceTitle}</h3>
      <p className="mt-1 text-xs text-slate-500">{strings.applianceSub}</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>{utilityType === "electricity" ? "AC Usage (hrs/day)" : "Garden / Tanker Wash"}</span>
            <span>{acHours}</span>
          </div>
          <input
            type="range"
            min={0}
            max={12}
            value={acHours}
            onChange={(e) => setAcHours(Number(e.target.value))}
            className="mt-1 w-full accent-indigo-600"
          />
        </div>

        {utilityType === "electricity" && (
          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>Geyser / Heater (hrs/day)</span>
              <span>{geyserHours}</span>
            </div>
            <input
              type="range"
              min={0}
              max={6}
              value={geyserHours}
              onChange={(e) => setGeyserHours(Number(e.target.value))}
              className="mt-1 w-full accent-indigo-600"
            />
          </div>
        )}

        <div>
          <div className="flex justify-between text-xs font-medium text-slate-700">
            <span>Additional Household Members</span>
            <span>{extraGuests}</span>
          </div>
          <input
            type="range"
            min={0}
            max={6}
            value={extraGuests}
            onChange={(e) => setExtraGuests(Number(e.target.value))}
            className="mt-1 w-full accent-indigo-600"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 text-xs">
        <span className="text-slate-700">
          Estimated appliance/seasonal addition:{" "}
          <strong className="text-indigo-700">
            +{estimatedExtraUnits} {utilityType === "electricity" ? "kWh" : "KL"}
          </strong>
        </span>
        {delta !== null && (
          <span className="text-slate-600">
            Observed increase vs prior average:{" "}
            <strong>
              {delta >= 0 ? "+" : ""}
              {delta} {utilityType === "electricity" ? "kWh" : "KL"}
            </strong>
          </span>
        )}
      </div>
    </div>
  );
}
