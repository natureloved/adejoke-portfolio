import Link from "next/link";
import { LAB, caseHref } from "@/data/work";
import { Eyebrow, Icon, SectionTitle } from "./ui";

const FEATURED_IDS = ["drawbound", "cynex", "verdict"] as const;
const FEATURED = FEATURED_IDS.map((id) => LAB.find((l) => l.id === id)!);

function LabActions({ live, repo, caseSlug }: { live?: string; repo?: string; caseSlug?: string }) {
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
      {caseSlug ? (
        <Link className="project-action" href={caseHref({ slug: caseSlug })}>
          Case study
          <Icon name="i-arrow-up-right" />
        </Link>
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
            Three more builds, each with a live demo and public source.
          </p>
        </div>
      </div>

      <div className="lab-rows" data-motion-group>
        {FEATURED.map((l) => (
          <article
            className="lab-entry lab-row"
            data-motion="rise"
            key={l.id}
            data-live={l.live ? "true" : "false"}
          >
            <div className="lab-row-copy">
              <h3 className="project-title">{l.name}</h3>
              <p className="lab-proof-row">
                {l.proofHref ? (
                  <a className="lab-proof" href={l.proofHref} target="_blank" rel="noopener noreferrer">
                    {l.proof}
                  </a>
                ) : (
                  <span className="lab-proof">{l.proof}</span>
                )}
                {l.joint ? <span className="lab-joint">Joint build</span> : null}
                {l.live ? <span className="lab-live">Live</span> : null}
              </p>
              <p className="project-description">
                {l.id === "drawbound" ? (
                  <>
                    Self-custodial Bitcoin credit on Tachi signet.{" "}
                    <a href="https://github.com/natureloved/DrawBound" target="_blank" rel="noopener noreferrer">
                      311 tests
                    </a>{" "}
                    pass. The live fixture states its limits.
                  </>
                ) : (
                  l.short
                )}
              </p>
            </div>
            <LabActions live={l.live} repo={l.repo} caseSlug={l.caseSlug} />
          </article>
        ))}
      </div>
    </section>
  );
}
