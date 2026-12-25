import Image from "next/image";
import { LAB } from "@/data/work";
import LivePreview from "./LivePreview";
import { Eyebrow, Icon, SectionTitle } from "./ui";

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
            {l.shot && l.live && l.preview ? (
              <LivePreview
                url={l.live}
                name={l.name}
                shot={l.shot}
                allowLive={l.preview === true}
                className="lab-preview"
              />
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
              {l.proofHref ? (
                <a className="lab-proof" href={l.proofHref} target="_blank" rel="noopener noreferrer">
                  {l.proof}
                </a>
              ) : (
                <span className="lab-proof">{l.proof}</span>
              )}
              {l.joint ? <span className="lab-joint">Joint build</span> : null}
            </p>
            <p className="project-description">
              {l.id === "nutcheck" ? (
                <>
                  Joint build with Johnson (Jayanng). The pre-flight check for Cashu ecash. Paste a token and get a report of what can be verified before your wallet swaps it, with the limits printed on the label.{" "}
                  <a href="https://github.com/Jayanng/nutcheck" target="_blank" rel="noopener noreferrer">
                    293 tests
                  </a>{" "}
                  pass, and a real residue collision it catches is filed as{" "}
                  <a href="https://github.com/cashubtc/cashu.me/issues/629" target="_blank" rel="noopener noreferrer">
                    cashu.me issue 629
                  </a>
                  .
                </>
              ) : l.id === "drawbound" ? (
                <>
                  Borrow against your Bitcoin without ever handing it over. A self-custodial credit protocol on Tachi signet where every draw, repay and unlock needs a fresh loan-health proof, and a draw pays out to your own key, never to a vault address nobody can spend from.{" "}
                  <a href="https://github.com/natureloved/DrawBound" target="_blank" rel="noopener noreferrer">
                    311 tests
                  </a>{" "}
                  pass. Honest limits: the live fixture&apos;s DRAW is a proof-gated self-transfer, not lender credit, and live UNLOCK is unproven.
                </>
              ) : (
                l.tagline
              )}
            </p>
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
