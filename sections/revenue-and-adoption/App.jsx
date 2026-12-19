"use client";

import React, { useState } from "react";
import "./style.css";
import { getLandingStrings } from "../../lib/landingI18n";

export default function App({ lang = "en" }) {
  const [active, setActive] = useState(0);
  const s = getLandingStrings(lang);

  return (
    <main>
      <section id="benefits" aria-labelledby="journey-heading">
        <div className="panel">
          <div className="grain" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="content">
            <div className="intro">
              <p className="badge">BillWise AI</p>
              <h2 id="journey-heading">{s.s4Title}</h2>
              <p className="subtitle">{s.heroSubtitle}</p>
              <a className="cta" href="#audit">
                {s.navRunAudit}
              </a>
            </div>
            <div className="journey">
              <div className="card-row">
                {s.s4Items.map((b, i) => (
                  <React.Fragment key={b.label}>
                    {i > 0 && (
                      <div className="connector" aria-hidden="true">
                        <svg viewBox="0 0 20 44" preserveAspectRatio="none">
                          <path d="M0 0C0 0 1.5 16 10 16C18.5 16 20 0 20 0V44C20 44 18.5 28 10 28C1.5 28 0 44 0 44Z" fill="white" />
                        </svg>
                      </div>
                    )}
                    <article
                      className={"card card-" + i + (active === i ? " active" : "")}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => setActive(i)}
                    >
                      <button
                        className="card-button"
                        aria-label={b.label}
                        aria-expanded={active === i}
                        onClick={() => setActive(i)}
                      />
                      <div className="card-copy">
                        <h3>{b.label}</h3>
                        <div className="copy-grid">
                          <p className="summary">{b.stat}</p>
                          <div className="details">
                            <p>{b.desc}</p>
                          </div>
                        </div>
                      </div>
                    </article>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
