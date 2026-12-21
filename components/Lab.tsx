import Image from "next/image";
import { LAB } from "@/data/work";
import LivePreview from "./LivePreview";
import { Eyebrow, Icon, SectionTitle } from "./ui";

/*
 * The lab is three builds, each carrying proof a visitor can check. The
 * eight-row compact list and its category filter were cut on 2026-12-21:
 * eighteen projects asked the reader to do the ranking, so the page now
 * shows nine in total and every one earns its place. ELARSAGE GADGETS is
 * in the data file for the resume generator but renders as the live-shop
 * callout in Work, not here. See docs/hire-for-cut-design-contract.md.
 *
 * Cynex and NutCheck show live previews of their deployments, the same
 * treatment as the ELARSAGE callout. DrawBound dropped here from the
 * flagships on 2026-12-21 and its site refuses framing
 * (frame-ancestors 'none'), so its card carries a real screenshot and
 * says so in the caption. See
 * docs/satsloom-flagship-previews-design-contract.md.
 */
const FEATURED_IDS = ["cynex", "nutcheck", "drawbound"] as const;
const FEATURED = FEATURED_IDS.map((id) => LAB.find((l) => l.id === id)!);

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
  return (
    <section className="section container" id="lab" aria-labelledby="labHeading">
      <div className="section-heading">
        <div>
          <Eyebrow>04 The lab</Eyebrow>
          <SectionTitle id="labHeading">
            More work, <em>with the proof.</em>
          </SectionTitle>
          <p className="section-description" data-motion="rise" data-motion-delay="120">
            Three more builds, each carrying proof a visitor can check:
            receipts on chain, tests passing, a live fixture that states
            its limits. Their testnet and signet status is stated on each
            card, in the open.
          </p>
        </div>
      </div>

      <div className="projects-grid lab-featured-grid" data-motion-group>
        {FEATURED.map((l) => (
          <article
            className="project-card lab-entry lab-featured"
            data-motion="rise"
            key={l.id}
            data-live={l.live ? "true" : "false"}
          >
            {/*
              The preview chrome carries the Live signal, so the status
              pill only renders on the screenshot card, where nothing
              else says it. The pill and data-live must agree.
            */}
            {l.preview && l.live ? (
              <LivePreview url={l.live} name={l.name} className="lab-preview" />
            ) : l.shot ? (
              <figure className="lab-shot">
                <Image
                  src={l.shot.src}
                  alt={l.shot.alt}
                  width={1200}
                  height={750}
                  sizes="(max-width: 600px) 100vw, (max-width: 780px) 50vw, 380px"
                />
                <figcaption>{l.shot.caption}</figcaption>
                <span className="project-status">
                  <span className="project-status-text">{l.live ? "Live" : "Source only"}</span>
                </span>
              </figure>
            ) : (
              <span className="project-status">
                <span className="project-status-text">{l.live ? "Live" : "Source only"}</span>
              </span>
            )}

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
    </section>
  );
}
