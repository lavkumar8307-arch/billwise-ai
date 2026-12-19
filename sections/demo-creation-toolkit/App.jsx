"use client";

import React from "react";
import icons from "./icons.json";
import "./motion.css";
import { getLandingStrings } from "../../lib/landingI18n";

function Icon({ index }) {
  return (
    <span
      className="svg-icon"
      dangerouslySetInnerHTML={{ __html: icons.primary[index % icons.primary.length] }}
    />
  );
}

export default function App({ lang = "en" }) {
  const s = getLandingStrings(lang);

  return (
    <main>
      <section id="demo-stack" aria-labelledby="demo-stack-heading">
        <div className="intro">
          <p className="badge">BillWise Toolkit</p>
          <h2 id="demo-stack-heading">{s.s6Title}</h2>
          <p className="subtitle">{s.heroSubtitle}</p>
        </div>
        <div className="grid-fade">
          <ul className="tool-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
            {s.s6Cards.map((card, i) => (
              <li data-primary="true" className={"primary primary-" + (i % 4)} key={card.title}>
                <article className="card" style={{ padding: 28 }}>
                  <div className="card-heading">
                    <span className={"card-icon tone-" + (i % 4)}>
                      <Icon index={i} />
                    </span>
                    <h3>{card.title}</h3>
                  </div>
                  <p className="description">{card.desc}</p>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
