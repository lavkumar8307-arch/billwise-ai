"use client";

import { useState } from "react";
import { getLandingStrings } from "../../lib/landingI18n";

export default function App({ lang = "en" }) {
  const s = getLandingStrings(lang);
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <main id="helpful-tips">
      <section className="blog-section" aria-labelledby="blog-heading">
        <div className="container">
          <div className="section-content">
            <h2 id="blog-heading">{s.s9Title}</h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: 20,
                marginTop: 28,
              }}
            >
              {s.s9Tips.map((tip, i) => (
                <article
                  key={tip.title}
                  onClick={() => setOpenIdx(openIdx === i ? -1 : i)}
                  style={{
                    borderRadius: 20,
                    border: openIdx === i ? "2px solid #444ce7" : "1px solid #e2e8f0",
                    background: "#fff",
                    padding: 22,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: "#eef4ff",
                      color: "#444ce7",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 800,
                      fontSize: 14,
                    }}
                  >
                    {i + 1}
                  </div>
                  <h3 style={{ marginTop: 14, fontSize: 17, fontWeight: 800, color: "#0f172a" }}>
                    {tip.title}
                  </h3>
                  <p style={{ marginTop: 8, fontSize: 13, lineHeight: 1.55, color: "#475569" }}>
                    {tip.summary}
                  </p>
                  {openIdx === i && (
                    <div
                      style={{
                        marginTop: 12,
                        paddingTop: 12,
                        borderTop: "1px solid #e2e8f0",
                        display: "grid",
                        gap: 8,
                        fontSize: 13,
                        lineHeight: 1.6,
                        color: "#334155",
                      }}
                    >
                      {tip.body.map((p, idx) => (
                        <p key={idx} style={{ margin: 0 }}>
                          {p}
                        </p>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
