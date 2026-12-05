// Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039
// Sliding pill tabs: the filter pill stretches and glides to the active
// button, and the list below changes with it. Ported to the project's own
// tokens and semantics: the control stays a group of aria-pressed filter
// buttons (it filters a list, it is not a tab panel), the pill is green
// rather than black, and only the pill mechanics and the arrow-key movement
// are taken from #039. The panel, list rows and gradient art of #039 are
// not used; the rows are this site's own.

"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { LAB } from "@/data/work";
import { Eyebrow, Icon, SectionTitle } from "./ui";

const FILTERS = ["All", "Product", "Protocol", "Agent", "Tooling"] as const;
type Filter = (typeof FILTERS)[number];

/*
 * The three featured builds carry proof a visitor can check. Everything
 * else is a compact list row. The split is data-driven: an entry with a
 * proof chip is featured, the rest are listed. The featured order is
 * fixed here, not inherited from the data file: Cynex, SatsLoom, NutCheck.
 */
const FEATURED_IDS = ["cynex", "satsloom", "nutcheck"] as const;
const FEATURED = FEATURED_IDS.map((id) => LAB.find((l) => l.id === id)!);
const LIST = LAB.filter((l) => !l.proof);

function LabActions({ live, repo }: { live?: string; repo?: string }) {
  return (
    <div className="project-actions">
      {live ? (
        <a
          className="project-action project-action-primary"
          href={live}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="i-arrow-up-right" />
          Live
        </a>
      ) : null}
      {repo ? (
        <a
          className={`project-action${live ? "" : " project-action-primary"}`}
          href={repo}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="i-github" />
          Source
        </a>
      ) : null}
    </div>
  );
}

export default function Lab() {
  const [filter, setFilter] = useState<Filter>("All");
  const shown = LIST.filter((l) => filter === "All" || l.category === filter);

  /*
   * Sliding pill (#039). The pill is positioned from the active button's
   * measured offset and width, so it glides when the filter changes or the
   * layout shifts. Until the first measurement lands, the container has no
   * has-pill class and the active button keeps its plain white background,
   * so the control is never left without a visible active state.
   */
  const filtersRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const container = filtersRef.current;
      const active = buttonRefs.current[FILTERS.indexOf(filter)];
      if (!container || !active) return;
      setPill({ x: active.offsetLeft, w: active.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [filter]);

  const onFilterKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = FILTERS.indexOf(filter);
    const next =
      FILTERS[(i + (e.key === "ArrowRight" ? 1 : FILTERS.length - 1)) % FILTERS.length];
    setFilter(next);
    buttonRefs.current[FILTERS.indexOf(next)]?.focus();
  };

  return (
    <section className="section container" id="lab" aria-labelledby="labHeading">
      <div className="section-heading">
        <div>
          <Eyebrow>04 The lab</Eyebrow>
          <SectionTitle id="labHeading">
            More work, <em>with the proof.</em>
          </SectionTitle>
          <p className="section-description">
            Three lab builds carry proof a visitor can check: receipts on
            chain, tests passing, a live mode that shipped. The rest are
            smaller experiments, each one solving a question I could not
            answer any other way.
          </p>
        </div>

        <div
          className={`filters${pill ? " has-pill" : ""}`}
          role="group"
          aria-label="Filter the rest of the lab"
          ref={filtersRef}
          onKeyDown={onFilterKeyDown}
        >
          <span
            className="filter-pill"
            aria-hidden="true"
            style={
              pill
                ? { transform: `translateX(${pill.x}px)`, width: `${pill.w}px` }
                : { opacity: 0 }
            }
          />
          {FILTERS.map((f, i) => {
            const count =
              f === "All" ? LIST.length : LIST.filter((l) => l.category === f).length;
            return (
              <button
                key={f}
                type="button"
                ref={(el) => {
                  buttonRefs.current[i] = el;
                }}
                className={`filter-btn${filter === f ? " is-active" : ""}`}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
                <span className="filter-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        Showing {shown.length} of {LIST.length} more lab builds.
      </p>

      {/*
        Featured row. Larger cards than the old grid, each with its proof
        chip first and a joint badge where the build was joint. The status
        is stated in words, Live or Source only; the old decorative dot is
        gone. SatsLoom has no deployment, so its Source link takes the
        primary slot, as before.
      */}
      <div className="projects-grid lab-featured-grid">
        {FEATURED.map((l) => (
          <article
            className="project-card lab-entry lab-featured"
            key={l.id}
            data-live={l.live ? "true" : "false"}
          >
            <span className="project-status">
              <span className="project-status-text">{l.live ? "Live" : "Source only"}</span>
            </span>

            <h3 className="project-title">{l.name}</h3>
            <p className="lab-proof-row">
              <span className="lab-proof">{l.proof}</span>
              {l.joint ? <span className="lab-joint">Joint build</span> : null}
            </p>
            <p className="project-description">{l.tagline}</p>
            <div className="project-tags">
              {l.note ? <span>{l.note}</span> : null}
              {l.stack.slice(0, 3).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>

            <LabActions live={l.live} repo={l.repo} />
          </article>
        ))}
      </div>

      <h3 className="lab-subhead">The rest of the lab</h3>

      {/*
        Compact list. One dense row per build: name, one short line, tags,
        and the same Live and Source links. The category filter applies
        here only; the featured row above never filters away.
      */}
      {shown.length === 0 ? (
        <p className="lab-empty">
          Nothing in this category is in the list yet.{" "}
          <button type="button" className="lab-empty-reset" onClick={() => setFilter("All")}>
            Show all {LIST.length}
          </button>
        </p>
      ) : (
        <ul className="lab-list">
          {shown.map((l) => (
            <li key={l.id}>
              <article className="lab-entry lab-row" data-live={l.live ? "true" : "false"}>
                <div className="lab-row-main">
                  <h3 className="lab-row-title">{l.name}</h3>
                  <p className="lab-row-line">{l.short ?? l.tagline}</p>
                  <div className="project-tags lab-row-tags">
                    {l.note ? <span>{l.note}</span> : null}
                    {l.stack.slice(0, 3).map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>
                <div className="lab-row-side">
                  <span className="lab-row-status">
                    {l.live ? "Live" : "Source only"}
                  </span>
                  <LabActions live={l.live} repo={l.repo} />
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
