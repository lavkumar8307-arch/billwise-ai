"use client";

import React, { useEffect, useRef, useState } from "react";
import { getLandingStrings } from "../../lib/landingI18n";

function Dots() {
  return (
    <span className="dots">
      <i />
      <i />
      <i />
    </span>
  );
}
function Rings() {
  return (
    <span className="rings">
      <i />
      <i />
      <i />
    </span>
  );
}
function Icon({ type }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {type === 0 ? (
        <path d="M7 8h6M7 12h9M5 3h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8l-5 3V5a2 2 0 0 1 2-2Z" />
      ) : type === 2 ? (
        <path d="M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      ) : (
        <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
      )}
    </svg>
  );
}
function MiniDemo({ updated, done }) {
  return (
    <div className={"mini " + (!updated && !done ? "empty" : "") + (done ? " done" : "")}>
      {!updated && !done ? (
        "+"
      ) : (
        <>
          <div className="browserbar">
            <i />
            <i />
            <i />
          </div>
          <div className={"mini-content " + (updated ? "rows" : "")}>
            {updated ? (
              [0, 1, 2].map((i) => (
                <div key={i}>
                  <i />
                  <b style={{ width: 75 - i * 15 + "%" }} />
                </div>
              ))
            ) : (
              <>
                <b />
                <div>
                  <i />
                  <i />
                </div>
                <strong />
              </>
            )}
          </div>
        </>
      )}
      {done && <span className="check">✓</span>}
      {updated && !done && <span className="refresh">⟳</span>}
    </div>
  );
}

function Workflow() {
  const [t, setT] = useState(0);
  const ref = useRef(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => setT((performance.now() - start) % 14300), 50);
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / 784));
    if (ref.current) ro.observe(ref.current);
    return () => {
      clearInterval(id);
      ro.disconnect();
    };
  }, []);

  const active = t < 600 ? -1 : t < 6350 ? 0 : t < 9000 ? 1 : t < 11650 ? 2 : -1;
  const busy = (t >= 1450 && t < 2300) || (t >= 7200 && t < 8050) || (t >= 9850 && t < 10700);
  const done = [t >= 2950, t >= 8700, t >= 11350];
  const cursor = t >= 3550 && t < 6050;
  const button = t >= 4900;

  return (
    <div className="workflow-frame">
      <div className="workflow" ref={ref}>
        <div className="glow" />
        <div className="glow alt" />
        <Rings />
        <div className="scene" style={{ transform: `translate(-50%,-50%) scale(${scale})` }}>
          <svg className="wires" viewBox="0 0 592 384">
            {[0, 1, 2].map((i) => {
              const y = [112, 192, 272][i];
              const o = [92, 192, 292][i];
              return (
                <g key={i}>
                  <path d={`M194 ${y} C225.2 ${y},230.48 192,242 192`} />
                  <path d={`M354 192 C364.8 192,364.8 ${o},384 ${o}`} />
                  {active === i && (
                    <>
                      <path className="pulse" pathLength="1" key={"in" + i} d={`M194 ${y} C225.2 ${y},230.48 192,242 192`} />
                      <path className="pulse outpulse" pathLength="1" d={`M354 192 C364.8 192,364.8 ${o},384 ${o}`} />
                    </>
                  )}
                </g>
              );
            })}
          </svg>
          {["Bill PDF / Photo", "Meter Photo", "Past 3–6 Bills"].map((s, i) => (
            <div key={s} className={"trigger " + (active === i ? "active" : "")} style={{ top: [112, 192, 272][i] }}>
              <span>
                <Icon type={i} />
              </span>
              <b>{s}</b>
            </div>
          ))}
          <div className="hub">
            <div>
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 7,
                  background: "linear-gradient(135deg,#444ce7,#0ea5e9)",
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 10,
                  fontWeight: 800,
                }}
              >
                BW
              </span>
              <b>{busy ? <><Dots /> Auditing</> : "BillWise Engine"}</b>
            </div>
          </div>
          {[0, 1].map((i) => (
            <div key={i} className="output" style={{ top: [92, 192][i] }}>
              <div>
                <MiniDemo updated={i === 1} done={done[i]} />
                <span className={"label " + (i === 0 ? (done[i] ? "new" : "none") : done[i] ? "updated" : "old")}>
                  {i === 0 ? (done[i] ? "Verdict ready" : "Awaiting bill") : done[i] ? "Tariff matched" : "Checking slabs"}
                </span>
              </div>
            </div>
          ))}
          <div className="output slack" style={{ top: 292 }}>
            <div>
              <span className="slack-icon" style={{ fontWeight: 800, color: "#444ce7" }}>
                PDF
              </span>
              <span>
                <b>Evidence &amp; Draft</b>
                <small>{done[2] ? "Billed vs Expected ready" : <Dots />}</small>
              </span>
            </div>
          </div>
          {done[0] && <span className={"beacon " + (button ? "button" : "block")} />}
          <span className={"fake-cursor " + (cursor ? "visible" : "")} style={{ left: button ? 404 : 423, top: button ? 112 : 90 }}>
            <svg viewBox="0 0 24 24">
              <path d="M3 2l16 9.5-6.8 1.7L8.6 20z" fill="#181d27" stroke="white" strokeWidth="1.5" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function App({ lang = "en", onUploadClick, onDemoClick }) {
  const s = getLandingStrings(lang);
  return (
    <main id="reconstruction">
      <div className="paper">
        <div className="dots-bg" />
        <div className="grid-bg" />
        <div className="grain" />
      </div>
      <div className="content">
        <a
          className="announcement"
          href="#audit"
          onClick={(e) => {
            e.preventDefault();
            onDemoClick?.();
          }}
        >
          <Rings />
          <span>
            <b>{s.heroPillBadge}</b> {s.heroPillText}
          </span>
        </a>
        <h1>
          {s.heroTitleLine1}
          <br className="desktop" /> {s.heroTitleLine2}
        </h1>
        <div className="intro">{s.heroSubtitle}</div>
        <div style={{ display: "inline-flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <button type="button" className="primary" style={{ border: 0 }} onClick={() => onUploadClick?.()}>
            {s.heroPrimaryBtn}
          </button>
          <button
            type="button"
            className="primary"
            style={{ background: "#fff", color: "#1d2735", border: "1px solid #d1d5db" }}
            onClick={() => onDemoClick?.()}
          >
            {s.heroSecondaryBtn}
          </button>
        </div>
        <Workflow />
        <div className="trust" style={{ marginTop: 96, marginBottom: 0 }}>
          <h2>{s.heroTrustTitle}</h2>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            {["BILL_CORRECT", "EXPLAINED_BUT_HIGH", "LIKELY_ERROR", "CANNOT_VERIFY"].map((v) => (
              <span
                key={v}
                style={{
                  padding: "8px 14px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.1)",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 600,
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              >
                {v.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
