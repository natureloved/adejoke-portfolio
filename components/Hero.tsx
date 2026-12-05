import { HERO_PROOF, POSITIONING, SITE } from "@/lib/site";
import { ContactTrigger } from "./ContactContext";
import HeroJourney from "./HeroJourney";
import { Eyebrow, Icon } from "./ui";
import ReadingToggle from "./ReadingToggle";

export default function Hero() {
  return (
    <section className="container hero" id="top" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <Eyebrow className="hero-eyebrow">Full-stack &amp; blockchain developer</Eyebrow>

        <h1 id="hero-heading">
          I build software that <em>moves money</em> and saves people work.
        </h1>

        <p className="hero-description">
          I&rsquo;m {SITE.name}, a full-stack and blockchain developer.{" "}
          <strong>
            I design and build software for Bitcoin Layer-2s, on-chain agents, and the
            institutions that depend on it.
          </strong>{" "}
          Most of it is deployed and open, and every claim below links to something you can
          check yourself.
        </p>

        <div data-plain className="hero-description">
          {POSITIONING.plain}
        </div>
        <div data-tech className="hero-description">
          {POSITIONING.technical}
        </div>

        <div className="hero-actions">
          <a className="btn" href="#work">
            See the work
            <Icon name="i-arrow-down" />
          </a>
          <ContactTrigger className="btn btn-outline hero-secondary">
            Start a conversation
          </ContactTrigger>
          <a className="btn btn-outline hero-secondary" href={SITE.resume} download>
            Résumé
            <Icon name="i-download" />
          </a>
        </div>

        <div className="hero-actions" style={{ marginTop: 18 }}>
          <ReadingToggle />
          {/*
            The switch used to sit here unlabelled. "Plain" and "Technical"
            are meaningless to the reader who most needs the choice, so the
            hint is the sentence that tells them what they are choosing
            between. The reassurance line removed alongside it ("Jargon
            explained in the FAQ") pointed at the same thing twice.
          */}
          <span data-plain className="hero-reassurance" style={{ margin: 0 }}>
            <Icon name="i-message" />
            Not a developer? Start in Plain, every term is explained.
          </span>
        </div>

        <dl className="hero-stats">
          {HERO_PROOF.map((item) => (
            <div key={item.label}>
              <dd>{item.value}</dd>
              <dt>{item.label}</dt>
              <dd className="stat-note">{item.note}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="hero-art">
        <div className="art-board" />
        <span className="art-label">Lighnib, settling a payment</span>
        <HeroJourney />
      </div>
    </section>
  );
}
