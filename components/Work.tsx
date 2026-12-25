"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ELARSAGE, FLAGSHIPS, caseHref } from "@/data/work";
import LivePreview from "./LivePreview";
import { Eyebrow, Icon, SectionTitle } from "./ui";

const FILTERS = [
  { key: "all", label: "All work" },
  { key: "Protocol", label: "Protocol" },
  { key: "Product", label: "Product" },
] as const;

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

export default function Work() {
  const [filter, setFilter] = useState<string>("all");
  const shown = FLAGSHIPS.filter((p) => filter === "all" || p.category === filter);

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
            protocols, shipped end to end. The five builds below are the evidence,
            and every claim links to something you can check.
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
              {f.key === "all" ? <span className="filter-count">{FLAGSHIPS.length}</span> : null}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        Showing {shown.length} of {FLAGSHIPS.length} projects.
      </p>

      <article className="project-card lab-featured live-shop" data-live="true" data-motion="settle">
        <span className="project-status">
          <span className="project-status-text">Live</span>
        </span>
        <div className="live-shop-copy">
          <h3 className="project-title">{ELARSAGE.name}</h3>
          <p className="lab-proof-row">
            <span className="lab-proof">Live client build</span>
            <span className="lab-joint">Real shop, real customers</span>
          </p>
          <p className="project-description live-shop-description">
            Not everything on this page is a testnet. This one runs a real
            gadget shop in Computer Village, Ikeja: guests browse and check
            out without an account, the order reaches the shop on WhatsApp,
            and a printable receipt with the device IMEI waits behind the
            admin.
          </p>
          <div className="project-tags">
            <span>Client build · live shop</span>
            {ELARSAGE.tech.stack.slice(0, 3).map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <CardActions
            live={ELARSAGE.links.live}
            casePath={caseHref(ELARSAGE)}
          />
        </div>
        {ELARSAGE.shot && ELARSAGE.links.live ? (
          <LivePreview
            url={ELARSAGE.links.live}
            name={ELARSAGE.name}
            shot={ELARSAGE.shot}
            allowLive={ELARSAGE.preview === true}
            parallax={0.035}
          />
        ) : null}
      </article>

      <div className="projects-grid" data-motion-group>
        {shown.map((p) => (
          <article className="project-card" key={p.id} data-motion="rise">
            <div className="project-media">
              {p.shot && p.links.live ? (
                <LivePreview
                  url={p.links.live}
                  name={p.name}
                  shot={p.shot}
                  allowLive={p.preview === true}
                  className="card-preview"
                />
              ) : p.shot ? (
                <Image
                  src={p.shot.src}
                  alt={p.shot.alt}
                  width={1200}
                  height={750}
                  sizes="(max-width: 600px) 100vw, (max-width: 780px) 50vw, 380px"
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
              <span>{p.role}</span>
              <span>
                {p.number} / {FLAGSHIPS.length.toString().padStart(2, "0")}
              </span>
            </div>

            <h3 className="project-title">
              <Link href={caseHref(p)} data-case-opener={p.id}>
                {p.name}
                <span className="project-arrow" aria-hidden="true">
                  <Icon name="i-arrow-up-right" />
                </span>
              </Link>
            </h3>

            <p className="project-description">{p.headline} {p.does[0]}</p>

            <div className="project-tags">
              {p.tech.stack.slice(0, 3).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>

            <CardActions
              live={p.links.live}
              repo={p.links.repo}
              casePath={caseHref(p)}
            />
          </article>
        ))}
      </div>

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
