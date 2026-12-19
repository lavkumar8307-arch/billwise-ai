"use client";

import React, { useState } from "react";
import { getLandingStrings } from "../../lib/landingI18n";

const TONE_COLOR = {
  green: { bg: "#ecfdf3", border: "#abefc6", text: "#067647" },
  amber: { bg: "#fffaeb", border: "#fedf89", text: "#b54708" },
  red: { bg: "#fef3f2", border: "#fecdca", text: "#b42318" },
  grey: { bg: "#f8fafc", border: "#cbd5e1", text: "#334155" },
};

export default function App({ lang = "en" }) {
  const [tab, setTab] = useState(0);
  const s = getLandingStrings(lang);
  const current = s.s5Verdicts[tab] ?? s.s5Verdicts[0];
  const tone = TONE_COLOR[current.tone];

  return (
    <main>
      <section id="demo-types">
        <div className="section-shell">
          <header className="section-heading">
            <p className="eyebrow">{s.s5Note}</p>
            <h1>{s.s5Title}</h1>
            <p className="description">{s.heroSubtitle}</p>
          </header>

          <div className="demo-types-tabs">
            <div className="browser-shell" style={{ maxWidth: 960, margin: "0 auto" }}>
              <div className="tabs-top">
                <div role="tablist" aria-label="Verdicts" className="tabs">
                  {s.s5Verdicts.map((v, i) => (
                    <button
                      key={v.id}
                      role="tab"
                      aria-selected={i === tab}
                      onClick={() => setTab(i)}
                    >
                      {v.title}
                    </button>
                  ))}
                </div>
              </div>
              <div className="panel" role="tabpanel" style={{ padding: 32, textAlign: "left" }}>
                <div
                  style={{
                    borderRadius: 16,
                    padding: 28,
                    background: tone.bg,
                    border: `1px solid ${tone.border}`,
                    color: tone.text,
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase" }}>
                    {current.id.replace(/_/g, " ")}
                  </span>
                  <h2 style={{ fontSize: 26, fontWeight: 800, margin: "8px 0" }}>{current.title}</h2>
                  <p style={{ fontSize: 16, margin: "8px 0" }}>{current.meaning}</p>
                  <p style={{ fontSize: 14, fontWeight: 600, marginTop: 14 }}>Next step: {current.next}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
