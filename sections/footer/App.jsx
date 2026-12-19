"use client";

import React from "react";
import { getLandingStrings } from "../../lib/landingI18n";

export default function App({ lang = "en", onRunAudit }) {
  const s = getLandingStrings(lang);

  return (
    <footer className="footer">
      <section className="cta">
        <div className="cta-copy">
          <h2>{s.heroTitleLine1} {s.heroTitleLine2}</h2>
          <p>{s.footerText}</p>
          <div className="cta-actions">
            <a
              href="#audit"
              className="button primary"
              onClick={(e) => {
                e.preventDefault();
                onRunAudit?.("upload");
              }}
            >
              {s.navRunAudit}
            </a>
            <a
              href="#audit"
              className="button"
              onClick={(e) => {
                e.preventDefault();
                onRunAudit?.("demo");
              }}
            >
              {s.heroSecondaryBtn}
            </a>
          </div>
        </div>
      </section>

      <div className="footer-panel">
        <div className="container">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 20,
              paddingBottom: 24,
              borderBottom: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div>
              <strong style={{ fontSize: 18 }}>BillWise AI</strong>
              <p style={{ marginTop: 6, fontSize: 13, opacity: 0.8 }}>{s.footerText}</p>
            </div>
            <nav style={{ display: "flex", flexWrap: "wrap", gap: 18, fontSize: 13 }}>
              {["audit", "demo-types", "helpful-tips", "faq-section"].map((id, idx) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  {[s.navAudit, s.navVerdicts, s.navTips, s.navFaq][idx]}
                </a>
              ))}
            </nav>
          </div>
          <div style={{ paddingTop: 18, fontSize: 12, opacity: 0.75, display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12 }}>
            <span>{s.footerDisclaimer}</span>
            <span>{s.footerPrivacy}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
