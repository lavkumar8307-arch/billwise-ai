"use client";

import React, { useEffect, useRef, useState } from "react";
import { getLandingStrings } from "../../lib/landingI18n";

function useClock(period) {
  const [t, set] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => set((performance.now() - start) % period), 24);
    return () => clearInterval(id);
  }, [period]);
  return t;
}

function Glass({ children, className = "", style = {} }) {
  return (
    <div className={"glass " + className} style={style}>
      <div className="surface">{children}</div>
    </div>
  );
}

function Stage({ children }) {
  const ref = useRef();
  const [scale, set] = useState(0.712174);
  useEffect(() => {
    const ob = new ResizeObserver(([r]) => set((r.contentRect.width - 36) / 460));
    if (ref.current) ob.observe(ref.current);
    return () => ob.disconnect();
  }, []);
  return (
    <div className="stage" ref={ref}>
      <div className="decor">
        <i />
        <i />
        <div className="rings">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="scene" style={{ transform: `translate(-50%,-50%) scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

function Step1Scene() {
  const t = useClock(6000);
  const step = Math.floor(t / 1500);
  return (
    <Stage>
      <Glass className="connected" style={{ left: 70, top: 40, width: 320 }}>
        <div className="connected-title">
          <b>1. Upload Bill &amp; Meter</b>
        </div>
        {["Current bill (PDF / Photo)", "Physical meter photo", "Past 3–6 bills (optional)"].map((s, i) => (
          <div className={"connection-row " + (step > i ? "done" : "")} key={s}>
            <i className={step > i ? "check" : "empty"}>{step > i ? "✓" : ""}</i>
            <span>{s}</span>
          </div>
        ))}
      </Glass>
    </Stage>
  );
}

function Step2Scene() {
  const t = useClock(6000);
  const step = Math.floor(t / 1500);
  return (
    <Stage>
      <Glass className="connected" style={{ left: 70, top: 40, width: 320 }}>
        <div className="connected-title">
          <b>2. Deterministic Checks</b>
        </div>
        {["Slab-by-slab recalculation", "Meter vs bill date gap", "Season & billing period"].map((s, i) => (
          <div className={"connection-row " + (step > i ? "done" : "")} key={s}>
            <i className={step > i ? "check" : "empty"}>{step > i ? "✓" : ""}</i>
            <span>{s}</span>
          </div>
        ))}
      </Glass>
    </Stage>
  );
}

function Step3Scene() {
  const t = useClock(6000);
  const step = Math.floor(t / 1500);
  return (
    <Stage>
      <Glass className="connected" style={{ left: 70, top: 40, width: 320 }}>
        <div className="connected-title">
          <b>3. Honest Verdict &amp; Proof</b>
        </div>
        {["Why your bill rose (₹)", "4-state honest verdict", "Evidence checklist / PDF"].map((s, i) => (
          <div className={"connection-row " + (step > i ? "done" : "")} key={s}>
            <i className={step > i ? "check" : "empty"}>{step > i ? "✓" : ""}</i>
            <span>{s}</span>
          </div>
        ))}
      </Glass>
    </Stage>
  );
}

export default function App({ lang = "en" }) {
  const s = getLandingStrings(lang);
  const steps = [
    { title: s.s3Step1Title, desc: s.s3Step1Desc, Scene: Step1Scene },
    { title: s.s3Step2Title, desc: s.s3Step2Desc, Scene: Step2Scene },
    { title: s.s3Step3Title, desc: s.s3Step3Desc, Scene: Step3Scene },
  ];

  return (
    <main>
      <section id="how-it-works" aria-labelledby="section-title">
        <div className="section-panel">
          <div className="texture" />
          <div className="content">
            <div className="intro">
              <p className="eyebrow">{s.navHow}</p>
              <h1 id="section-title">{s.s3Title}</h1>
              <p className="summary">{s.heroSubtitle}</p>
            </div>
            <ol className="cards">
              {steps.map(({ title, desc, Scene }, i) => (
                <li key={i}>
                  <article>
                    <div aria-hidden="true">
                      <Scene />
                    </div>
                    <div className="card-copy">
                      <div className="card-title">
                        <span>{i + 1}</span>
                        <h2>{title}</h2>
                      </div>
                      <p>{desc}</p>
                    </div>
                  </article>
                </li>
              ))}
            </ol>
            <div className="cta">
              <a href="#audit">
                {s.navRunAudit}{" "}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M4 12h16m-7-7 7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
