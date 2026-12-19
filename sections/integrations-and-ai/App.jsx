"use client";

import React, { useState } from "react";
import { getLandingStrings } from "../../lib/landingI18n";

export default function App({ lang = "en" }) {
  const s = getLandingStrings(lang);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main id="faq-section">
      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "72px 24px" }}>
        <div style={{ textAlign: "center", maxWidth: 760, margin: "0 auto" }}>
          <h2 style={{ fontSize: 40, fontWeight: 800, margin: 0 }}>{s.s7Title}</h2>
          <p style={{ marginTop: 14, fontSize: 16, lineHeight: 1.6, color: "#4b5563" }}>
            {s.s7Text}
          </p>
        </div>

        <div
          style={{
            marginTop: 28,
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            justifyContent: "center",
          }}
        >
          {s.s7Chips.map((chip) => (
            <span
              key={chip.label}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 16px",
                borderRadius: 999,
                border: "1px solid #e2e8f0",
                background: "#fff",
                fontSize: 13,
                fontWeight: 600,
                color: "#0f172a",
              }}
            >
              <span>{chip.label}</span>
              <small
                style={{
                  padding: "2px 8px",
                  borderRadius: 999,
                  background: chip.status === "Supported" ? "#ecfdf3" : "#f1f5f9",
                  color: chip.status === "Supported" ? "#067647" : "#475569",
                  fontSize: 11,
                }}
              >
                {chip.status}
              </small>
            </span>
          ))}
        </div>

        <div style={{ maxWidth: 780, margin: "52px auto 0" }}>
          <h3 style={{ fontSize: 24, fontWeight: 800, textAlign: "center", marginBottom: 20 }}>
            {s.faqTitle}
          </h3>
          <div style={{ display: "grid", gap: 10 }}>
            {s.faqs.map((item, idx) => (
              <div
                key={item.q}
                style={{
                  border: "1px solid #e2e8f0",
                  borderRadius: 16,
                  background: "#fff",
                  overflow: "hidden",
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "16px 20px",
                    border: 0,
                    background: "transparent",
                    fontSize: 15,
                    fontWeight: 700,
                    textAlign: "left",
                    color: "#0f172a",
                  }}
                >
                  <span>{item.q}</span>
                  <span>{openFaq === idx ? "−" : "+"}</span>
                </button>
                {openFaq === idx && (
                  <p style={{ padding: "0 20px 16px", margin: 0, fontSize: 14, color: "#475569" }}>
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
