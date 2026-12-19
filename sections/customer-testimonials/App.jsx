"use client";

import React, { useState } from "react";
import { getLandingStrings } from "../../lib/landingI18n";

export default function App({ lang = "en" }) {
  const [active, setActive] = useState(0);
  const s = getLandingStrings(lang);

  return (
    <main>
      <section aria-labelledby="stories-heading" className="testimonials">
        <header>
          <p className="eyebrow">{s.s8Label}</p>
          <h2 id="stories-heading">{s.s8Title}</h2>
        </header>

        <div
          style={{
            maxWidth: 1020,
            margin: "32px auto 0",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 20,
            padding: "0 20px",
          }}
        >
          {s.s8Cases.map((c, i) => (
            <div
              key={c.quote}
              onClick={() => setActive(i)}
              style={{
                borderRadius: 20,
                padding: 24,
                background: "#fff",
                border: active === i ? "2px solid #444ce7" : "1px solid #e2e8f0",
                boxShadow: "0 10px 25px -10px rgba(0,0,0,0.08)",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#444ce7",
                  background: "#eef4ff",
                  padding: "4px 10px",
                  borderRadius: 999,
                }}
              >
                {s.s8Label}
              </span>
              <p style={{ marginTop: 14, fontSize: 16, fontWeight: 700, color: "#0f172a" }}>
                &ldquo;{c.quote}&rdquo;
              </p>
              <p style={{ marginTop: 10, fontSize: 13, fontWeight: 600, color: "#475569" }}>
                {c.verdict}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
