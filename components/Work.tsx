"use client";

import Link from "next/link";
import { useState } from "react";
import { ELARSAGE, FLAGSHIPS, caseHref, type Flagship } from "@/data/work";
import LivePreview from "./LivePreview";
import { Eyebrow, Icon, SectionTitle } from "./ui";

const FILTERS = [
  { key: "all", label: "All work" },
  { key: "Protocol", label: "Protocol" },
  { key: "Product", label: "Product" },
] as const;

const FEATURED_IDS = ["elarsage", "tipwall", "satsloom", "voz"] as const;
const COMPACT_IDS = ["acadex", "lighnib"] as const;

const FEATURED: Flagship[] = FEATURED_IDS.map((id) =>
  id === "elarsage" ? ELARSAGE : FLAGSHIPS.find((p) => p.id === id)!,
);
const COMPACT: Flagship[] = COMPACT_IDS.map((id) => FLAGSHIPS.find((p) => p.id === id)!);

const CARD_COPY: Record<string, string> = {
  elarsage:
    "A live gadget shop in Computer Village, Ikeja. Guests check out without an account, and the order reaches the shop on WhatsApp.",
  satsloom: "A merchant till that only credits payments it can prove.",
  voz: "Send money by saying it out loud. The person receiving it never has to read a wallet address.",
  tipwall: "Tip someone directly and say why. They keep all of it, and every tip is checked on the blockchain.",
};

function CardActions({
  live,
  repo,
  casePath,
}: {
  live?: string;
  repo?: string;
  casePath: string;
}) {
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
      <Link className="project-action" href={casePath}>
        Case study
        <Icon name="i-arrow-up-right" />
      </Link>
    </div>
  );
}

function matchesFilter(project: Flagship, filter: string) {
  return filter === "all" || project.category === filter;
}

export default function Work() {
  const [filter, setFilter] = useState<string>("all");
  const featured = FEATURED.filter((p) => matchesFilter(p, filter));
  const compact = COMPACT.filter((p) => matchesFilter(p, filter));
  const total = FEATURED.length + COMPACT.length;

  return (
    <section className="section container" id="work" aria-labelledby="workHeading">
      <div className="section-heading">
        <div>
          <Eyebrow>01 Selected work</Eyebrow>
          <SectionTitle id="workHeading">
            Less talk. <em>More building.</em>
          </SectionTitle>
          <p className="section-description hire-for" data-motion="rise" data-motion-delay="120">
            Hire me for full-stack product engineering: web apps, payments and
            protocols, shipped end to end. Every project below has a live demo, and all but the client shop
            have public source.
          </p>
        </div>

        <div className="filters" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={`filter-btn${filter === f.key ? " is-active" : ""}`}
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
              {f.key === "all" ? <span className="filter-count">{total}</span> : null}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        Showing {featured.length + compact.length} of {total} projects.
      </p>

      <div className="projects-grid featured-grid" data-motion-group>
        {featured.map((p) => (
          <article
            className="project-card featured-card"
            key={p.id}
            data-motion="rise"
            data-live="true"
          >
            <div className="project-media">
              {p.shot && p.links.live ? (
                <LivePreview
                  url={p.links.live}
                  name={p.name}
                  shot={p.shot}
                  allowLive={p.preview === true}
                  className="card-preview"
                />
              ) : null}
              <Link
                className="media-open"
                href={caseHref(p)}
                aria-label={`Read the ${p.name} case study`}
              >
                <span className="media-hint">
                  Read the case study
                  <Icon name="i-arrow-up-right" />
                </span>
              </Link>
            </div>

            <div className="project-meta">
              <span>{p.id === "elarsage" ? "Live client build" : p.joint ? `Joint build · ${p.role}` : p.role}</span>
              <span>{p.year}</span>
            </div>

            <h3 className="project-title">
              <Link href={caseHref(p)} data-case-opener={p.id}>
                {p.name}
                <span className="project-arrow" aria-hidden="true">
                  <Icon name="i-arrow-up-right" />
                </span>
              </Link>
            </h3>

            <p className="project-description">{CARD_COPY[p.id] ?? p.headline}</p>

            <CardActions
              live={p.links.live}
              repo={p.links.repo}
              casePath={caseHref(p)}
            />
          </article>
        ))}
      </div>

      {compact.length > 0 ? (
        <div className="work-compact" data-motion-group>
          <p className="work-compact-label">Also selected</p>
          {compact.map((p) => (
            <article className="work-row" key={p.id} data-motion="rise">
              <div className="work-row-copy">
                <h3 className="project-title">
                  <Link href={caseHref(p)} data-case-opener={p.id}>
                    {p.name}
                  </Link>
                </h3>
                <p>{p.headline}</p>
              </div>
              <CardActions
                live={p.links.live}
                repo={p.links.repo}
                casePath={caseHref(p)}
              />
            </article>
          ))}
        </div>
      ) : null}

      <div className="work-bottom">
        <span>Three more builds with checkable proof are in the lab below.</span>
        <a className="text-link" href="#lab">
          Browse the lab
          <Icon name="i-arrow-up-right" />
        </a>
      </div>
    </section>
  );
}
