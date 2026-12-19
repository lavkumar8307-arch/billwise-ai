"use client";

import React, { useEffect, useState } from "react";
import { getLandingStrings } from "../../lib/landingI18n";

const Arrow = () => (
  <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M4 12h16M13 5l7 7-7 7" />
  </svg>
);

export default function App({ lang = "en", onLangChange, onRunAudit }) {
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const s = getLandingStrings(lang);

  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") setMobile(false);
    };
    const scroll = () => setScrolled(window.scrollY > 20);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", scroll);
    return () => {
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  return (
    <header className="reconstruction">
      <div className="section-texture" />
      <div className="announcement">
        <div className="noise n0" />
        <div className="noise n1" />
        <div className="noise n2" />
        <div className="marquee" data-announcement-marquee>
          {[0, 1].map((copy) => (
            <div className="marquee-half" key={copy}>
              {[0, 1, 2].map((rep) => (
                <a
                  key={rep}
                  href="#audit"
                  onClick={(e) => {
                    e.preventDefault();
                    onRunAudit?.("demo");
                  }}
                  tabIndex={copy || rep ? -1 : 0}
                  aria-hidden={copy || rep ? true : undefined}
                >
                  <span>{s.announcementCta}</span>
                  {s.announcementText}
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>

      <nav className={scrolled ? "scrolled" : ""}>
        <div className="nav-container">
          <div className="nav-row">
            <a
              href="#top"
              className="logo"
              aria-label="BillWise AI"
              style={{ display: "inline-flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: 16 }}
            >
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, #444ce7, #0ea5e9)",
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                BW
              </span>
              <span>BillWise AI</span>
            </a>

            <div className="nav-links">
              <a href="#audit">{s.navAudit}</a>
              <a href="#how-it-works">{s.navHow}</a>
              <a href="#demo-types">{s.navVerdicts}</a>
              <a href="#helpful-tips">{s.navTips}</a>
              <a href="#faq-section">{s.navFaq}</a>
            </div>

            <div className="nav-actions">
              <div
                style={{
                  display: "inline-flex",
                  gap: 2,
                  padding: 3,
                  borderRadius: 999,
                  background: "#f1f5f9",
                  border: "1px solid #e2e8f0",
                }}
              >
                {[
                  ["en", "EN"],
                  ["te", "తెలుగు"],
                  ["hi", "हिन्दी"],
                ].map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLangChange?.(code)}
                    style={{
                      border: 0,
                      borderRadius: 999,
                      padding: "5px 10px",
                      fontSize: 12,
                      fontWeight: 600,
                      background: lang === code ? "#444ce7" : "transparent",
                      color: lang === code ? "#fff" : "#475569",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <a
                className="cta primary"
                href="#audit"
                onClick={(e) => {
                  e.preventDefault();
                  onRunAudit?.("upload");
                }}
              >
                {s.navRunAudit}
                <Arrow />
              </a>

              <button
                className="hamburger"
                aria-label="Open menu"
                aria-expanded={mobile}
                onClick={() => setMobile(true)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {mobile && (
          <div className="mobile-backdrop" onClick={() => setMobile(false)}>
            <div className="mobile-panel" onClick={(e) => e.stopPropagation()}>
              <div className="mobile-top">
                <button aria-label="Close menu" onClick={() => setMobile(false)}>
                  ✕
                </button>
              </div>
              <a className="mobile-row" href="#audit" onClick={() => setMobile(false)}>
                {s.navAudit}
              </a>
              <a className="mobile-row" href="#how-it-works" onClick={() => setMobile(false)}>
                {s.navHow}
              </a>
              <a className="mobile-row" href="#demo-types" onClick={() => setMobile(false)}>
                {s.navVerdicts}
              </a>
              <a className="mobile-row" href="#helpful-tips" onClick={() => setMobile(false)}>
                {s.navTips}
              </a>
              <a className="mobile-row" href="#faq-section" onClick={() => setMobile(false)}>
                {s.navFaq}
              </a>
              <div className="mobile-actions">
                <button
                  type="button"
                  className="cta primary"
                  onClick={() => {
                    setMobile(false);
                    onRunAudit?.("upload");
                  }}
                >
                  {s.navRunAudit}
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
