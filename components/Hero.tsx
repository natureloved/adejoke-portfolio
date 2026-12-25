import { FLAGSHIPS } from "@/data/work";
import { HERO_PROOF, POSITIONING, SITE } from "@/lib/site";
import { ContactTrigger } from "./ContactContext";
import { Eyebrow, Icon } from "./ui";
import LivePreview from "./LivePreview";

export default function Hero() {
  const flagship = FLAGSHIPS[0];
  const host = flagship.links.live;

  return (
    <section className="container hero" id="top" aria-labelledby="hero-heading">
      <div className="hero-copy">
        <Eyebrow className="hero-eyebrow">Full-stack &amp; blockchain developer</Eyebrow>

        <h1 id="hero-heading" data-motion="mask" data-motion-delay="90">
          I build software that <em>moves money</em> and saves people work.
        </h1>

        <p className="hero-description" data-motion="rise" data-motion-delay="200">
          I&rsquo;m {SITE.name}, a full-stack and blockchain developer.{" "}
          <strong>
            I design and build software for Bitcoin Layer-2s, on-chain agents, and the
            institutions that depend on those systems.
          </strong>{" "}
          Most of it is deployed and open, and every claim below links to something you can
          check yourself.
        </p>

        <div data-tech className="hero-description" data-motion="rise" data-motion-delay="260">
          {POSITIONING.technical}
        </div>

        <div className="hero-actions" data-motion="rise" data-motion-delay="320">
          <a className="btn" href="#work">
            See the work
            <Icon name="i-arrow-down" />
          </a>
          <ContactTrigger className="btn btn-outline hero-secondary">
            Start a conversation
          </ContactTrigger>
          <a
            className="btn btn-outline hero-secondary"
            href={SITE.resume}
            download={SITE.resumeDownload}
          >
            Résumé
            <Icon name="i-download" />
          </a>
        </div>

        <dl className="hero-stats" data-motion-group>
          {HERO_PROOF.map((item, i) => (
            <div key={item.label} data-motion="rise" data-motion-delay={440 + i * 60}>
              <dd aria-hidden="true" data-count={item.value}>{item.value}</dd>
              <dt>
                {"href" in item && item.href ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`${item.value} ${item.label}`}>
                    <span aria-hidden="true">{item.label}</span>
                  </a>
                ) : (
                  <span aria-hidden="true">{item.label}</span>
                )}
                <span className="sr-only">{`${item.value} ${item.label}`}</span>
              </dt>
              <dd className="stat-note" aria-hidden="true">{item.note}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="hero-art" aria-hidden="true">
        <div className="art-board" />
        <span className="art-label">REAL CODE. REAL DEPLOYMENTS.</span>

        <div className="browser-window" data-motion="settle" data-motion-delay="160">
          <div className="browser-chrome">
            <div className="window-dots">
              <i />
              <i />
              <i />
            </div>
            <div className="browser-address">
              {host ? host.replace(/^https?:\/\//, "").replace(/\/$/, "") : "satsloom.vercel.app"}
            </div>
            <Icon name="i-plus" />
          </div>
          {flagship.shot && host ? (
            <LivePreview
              url={host}
              name={flagship.name}
              shot={flagship.shot}
              allowLive={false}
              variant="bare"
              className="hero-preview"
              priority
            />
          ) : null}
        </div>

        <div className="deploy-card" data-motion="rise" data-motion-delay="340">
          <span className="deploy-check">
            <Icon name="i-check" />
          </span>
          <div>
            <strong>Credited only when proven.</strong>
            <small>SatsLoom, live on signet.</small>
          </div>
        </div>

        <div className="code-card" data-motion="rise" data-motion-delay="430">
          <div className="code-header">
            <i />
            preimage.ts
            <Icon name="i-code" />
          </div>
          <pre>
            <span className="code-line-num">1</span>
            <span className="code-purple">const</span> settled ={' '}
            <span className="code-yellow">verify</span>({'{'}
            {'\n'}
            <span className="code-line-num">2</span> preimage, paymentHash
            {'\n'}
            <span className="code-line-num">3</span>
            {'}'});
          </pre>
        </div>

        <div className="art-note" data-motion="fade" data-motion-delay="520">
          <svg className="note-arrow" viewBox="0 0 65 36">
            <path d="M52 32C58 13 32 1 8 11m0 0 9-1M8 11l6 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Nice on the surface. Solid underneath.
        </div>
      </div>
    </section>
  );
}
