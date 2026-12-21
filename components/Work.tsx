"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { FLAGSHIPS, LAB, type Flagship } from "@/data/work";
import LivePreview from "./LivePreview";
import { Eyebrow, Icon, SectionTitle } from "./ui";

const FILTERS = [
  { key: "all", label: "All work" },
  { key: "Protocol", label: "Protocol" },
  { key: "Product", label: "Product" },
] as const;

/**
 * The URL fragment that opens a case study, and the reverse. Deep links mean
 * a case study can be sent to someone, opened on load, and bookmarked,
 * without redesigning anything: the modal is already the way in, this only
 * remembers which one the address named.
 */
const hashFor = (id: string) => `#case-${id}`;
const idFromHash = (hash: string) =>
  hash.startsWith("#case-") ? hash.slice("#case-".length) : null;

function CaseDialog({
  project,
  onClose,
}: {
  project: Flagship | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const lastId = useRef<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (project && !el.open) el.showModal();
    if (!project && el.open) el.close();
  }, [project]);

  // Return focus to the card that was opened, but only after a real open then
  // close. Running this on mount would grab focus from the header and make the
  // page unreachable by keyboard.
  useEffect(() => {
    if (project) {
      lastId.current = project.id;
      return;
    }
    if (!lastId.current) return;
    const id = lastId.current;
    lastId.current = null;
    document.querySelector<HTMLElement>(`[data-case-opener="${id}"]`)?.focus();
  }, [project]);

  // The dialog's own close (Escape, the button) has to clear the fragment too,
  // otherwise the next reload reopens a case the reader already dismissed.
  const close = useCallback(() => {
    if (window.location.hash && idFromHash(window.location.hash)) {
      // history.replaceState rather than assigning location.hash: a plain
      // assignment would add a second history entry and fire hashchange,
      // which reopens the dialog this is trying to close.
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    onClose();
  }, [onClose]);

  return (
    <dialog ref={ref} className="modal case-modal" onClose={close} aria-labelledby="case-title">
      {project ? (
        <>
          <button className="dialog-close" type="button" onClick={close} aria-label="Close case study">
            <Icon name="i-plus" />
          </button>

          <div className="case-header">
            <Eyebrow>
              {project.number} {project.role}
            </Eyebrow>
            <h2 className="case-title" id="case-title">
              {project.name}
            </h2>
            <p className="case-subtitle">{project.headline}</p>
          </div>

          {/*
            The case study opens with the same evidence as the card: the
            live site itself where framing is allowed, a real screenshot
            where it is not (Acadex refuses embedding).
          */}
          {project.preview && project.links.live ? (
            <LivePreview
              url={project.links.live}
              name={project.name}
              className="case-preview"
            />
          ) : project.shot ? (
            <Image
              className="case-shot"
              src={project.shot.src}
              alt={project.shot.alt}
              width={1200}
              height={750}
              sizes="(max-width: 850px) 100vw, 810px"
            />
          ) : null}

          <div className="case-main">
            <p className="case-lead">{project.problem}</p>

            <div className="case-layout">
              <div className="case-story">
                <h3>What it actually does</h3>
                <ul className="delivery-list">
                  {project.does.map((d) => (
                    <li key={d}>
                      <Icon name="i-check" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>

                {project.tech.how.length > 0 ? (
                  <>
                    <h3>How it is built</h3>
                    {project.tech.how.slice(0, 2).map((h) => (
                      <p key={h.title}>
                        <strong>{h.title}.</strong> {h.body}
                      </p>
                    ))}
                  </>
                ) : null}

                {project.tech.hard.length > 0 ? (
                  <>
                    {/* Authored per project and otherwise dropped: these are the
                        parts a reader cannot see in a screenshot, which is the
                        evidence the rest of the page promises. */}
                    <h3>What was hard about it</h3>
                    <ul className="delivery-list case-hard">
                      {project.tech.hard.map((h) => (
                        <li key={h}>
                          <Icon name="i-sparkle" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>

              <aside className="case-facts">
                <dl>
                  <dt>Context</dt>
                  <dd>{project.context}</dd>
                  <dt>Year</dt>
                  <dd>{project.year}</dd>
                  {project.proof.map((p) => (
                    <div key={p.label}>
                      <dt>{p.label}</dt>
                      <dd>{p.value}</dd>
                    </div>
                  ))}
                  <dt>Stack</dt>
                  <dd>
                    <div className="project-tags">
                      {project.tech.stack.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </dd>
                </dl>
              </aside>
            </div>

            <div className="case-footer">
              <p>
                {project.links.live && project.links.repo
                  ? "Live and open source."
                  : project.links.repo
                    ? "Source only."
                    : "Live deployment."}
              </p>
              <div className="hero-actions" style={{ margin: 0 }}>
                {project.links.live ? (
                  <a className="btn" href={project.links.live} target="_blank" rel="noopener noreferrer">
                    {project.links.liveLabel ?? "Open the live site"}
                    <Icon name="i-arrow-up-right" />
                  </a>
                ) : null}
                {project.links.repo ? (
                  <a className="btn btn-outline" href={project.links.repo} target="_blank" rel="noopener noreferrer">
                    Read the source
                    <Icon name="i-code" />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}

export default function Work() {
  const [filter, setFilter] = useState<string>("all");
  const [openCase, setOpenCase] = useState<Flagship | null>(null);

  const shown = FLAGSHIPS.filter((p) => filter === "all" || p.category === filter);

  const open = useCallback((p: Flagship) => {
    // The fragment is set with replaceState so the back button does not walk
    // through every case study the reader opened on the way down the page.
    window.history.replaceState(null, "", hashFor(p.id));
    setOpenCase(p);
  }, []);

  const close = useCallback(() => setOpenCase(null), []);

  // Deep link on load: /#case-drawbound opens that case study. It has to wait
  // for hydration because the dialog is a client component, and it has to
  // check the hash again rather than only once, because the browser may not
  // have applied the fragment when the module first ran.
  useEffect(() => {
    const applyHash = () => {
      const id = idFromHash(window.location.hash);
      if (!id) return;
      const match = FLAGSHIPS.find((p) => p.id === id);
      if (match) setOpenCase(match);
    };
    applyHash();
    // A second click on the same shared link, or an edit to the address bar,
    // arrives as hashchange rather than a fresh mount.
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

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

      {/*
        The real one, first. Most of the builds below run on a testnet or
        came out of a hackathon, and this page says so on each of them.
        ELARSAGE GADGETS is the counterweight: a live client shop with real
        customers, so it sits above the flagship grid rather than in the
        lab where a skimming hiring manager would never reach it. No user
        counts or revenue are claimed; none are verified. The repository
        is private, so the live shop is the only link, as before.
      */}
      {(() => {
        const shop = LAB.find((l) => l.id === "elarsage")!;
        return (
          <article className="project-card lab-featured live-shop" data-live="true" data-motion="settle">
            <span className="project-status">
              <span className="project-status-text">Live</span>
            </span>
            <div className="live-shop-copy">
            <h3 className="project-title">{shop.name}</h3>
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
              {shop.note ? <span>{shop.note}</span> : null}
              {shop.stack.slice(0, 3).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="project-actions">
              <a
                className="project-action project-action-primary"
                href={shop.live}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="i-arrow-up-right" />
                Live
              </a>
            </div>
            </div>
            <LivePreview
              url={shop.live!}
              name={shop.name}
              loadingNote="The live shop loads here as you reach it."
              parallax={0.035}
            />
          </article>
        );
      })()}

      <div className="projects-grid" data-motion-group>
        {shown.map((p) => (
          <article className="project-card" key={p.id} data-motion="rise">
            {/*
              Card media is the live site itself where framing is
              allowed, a real screenshot where it is not. The media is
              a div with an overlay button, not a button wrapping the
              preview: an iframe inside a button is invalid nesting.
              The preview is pointer-events: none, so the overlay
              button receives every click and the hint still slides
              up on hover and focus.
            */}
            <div className="project-media">
              {p.preview && p.links.live ? (
                <LivePreview url={p.links.live} name={p.name} className="card-preview" />
              ) : p.shot ? (
                <Image
                  src={p.shot.src}
                  alt={p.shot.alt}
                  width={1200}
                  height={750}
                  sizes="(max-width: 600px) 100vw, (max-width: 780px) 50vw, 380px"
                />
              ) : null}
              <button
                type="button"
                className="media-open"
                onClick={() => open(p)}
                aria-label={`Read the ${p.name} case study`}
              >
                <span className="media-hint">
                  Read the case study
                  <Icon name="i-arrow-up-right" />
                </span>
              </button>
            </div>

            <div className="project-meta">
              <span>{p.role}</span>
              <span>
                {p.number} / {FLAGSHIPS.length.toString().padStart(2, "0")}
              </span>
            </div>

            <h3 className="project-title">
              <button type="button" onClick={() => open(p)} data-case-opener={p.id}>
                {p.name}
                <span className="project-arrow" aria-hidden="true">
                  <Icon name="i-arrow-up-right" />
                </span>
              </button>
            </h3>

            <p className="project-description">{p.headline} {p.does[0]}</p>

            <div className="project-tags">
              {p.tech.stack.slice(0, 3).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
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

      <CaseDialog project={openCase} onClose={close} />
    </section>
  );
}
