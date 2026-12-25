import { ABOUT_FACTS, SITE, STORY } from "@/lib/site";
import { Eyebrow, SectionTitle } from "./ui";

/**
 * The two-fields board. It used to be a flat desk illustration of grey
 * bars, which read as unfinished placeholder art on a phone. The board
 * now carries real content instead: the two fields, in the section's
 * own words, joined by a spine that draws as the board arrives. Every
 * line comes from the copy around it; nothing is invented. The
 * landscape frame and caption contracts (.desk-visual, .desk-note)
 * are preserved.
 */
function FieldsBoard() {
  return (
    <div className="fields-board">
      <span className="desk-label">WHERE I WORK</span>
      <div className="fields-panels">
        <div className="field-panel" data-motion="rise" data-motion-delay="140">
          <span className="field-kicker">Now</span>
          <strong>Radiography</strong>
          <p>
            First year, currently studying. Reading images honestly
            <span className="field-more">, refusing to guess what is not there</span>.
          </p>
        </div>
        <div className="fields-spine" aria-hidden="true">
          <span className="fields-spine-line" />
          <span className="fields-spine-node" />
        </div>
        <div className="field-panel" data-motion="rise" data-motion-delay="260">
          <span className="field-kicker">Alongside</span>
          <strong>Software</strong>
          <p>
            Full-stack and blockchain development
            <span className="field-more">. Understand the system, ship what just works</span>.
          </p>
        </div>
      </div>
      <div className="desk-note">
        <span>Two fields, one instinct.</span>
      </div>
    </div>
  );
}

/**
 * Section 05, "The person".
 *
 * The layout used to be one narrow column of copy beside a short illustration
 * that `align-items: center` floated in the middle of it. Measured at 1440px
 * that was 1601px of copy in a 563px column against a 372px image in a 551px
 * column, with a 614px dead band above the art and nothing to fill the left
 * side of the section.
 *
 * It is now three horizontal bands, which is also how the copy is organised:
 *
 *   1. a header band spanning the full width - the headline on the left, the
 *      two opening paragraphs on the right, so neither runs long on its own
 *   2. a two-column body - the narrative and the problem-solving block on the
 *      left, the chapters and the closing on the right, each at a readable
 *      measure
 *   3. a footer band - the illustration alongside the facts and the
 *      signature, so the art carries weight instead of floating in a gap
 */
export default function Story() {
  return (
    <section className="container about-section" id="about" aria-labelledby="aboutHeading">
      {/* 1. Header band. */}
      <div className="about-head">
        <div className="about-head-text">
          <Eyebrow>05 The person</Eyebrow>
          <SectionTitle id="aboutHeading">
            Not a straight <em>line.</em> That&rsquo;s the point.
          </SectionTitle>
        </div>
        <div className="about-head-copy">
          <p className="about-lead" data-motion="rise" data-motion-delay="120">{STORY.lead}</p>
          <p>{STORY.middle}</p>
        </div>
      </div>

      {/* 2. Body band. */}
      <div className="about-body">
        {/*
          The problem-solving reframe. It is pulled out of the paragraph flow
          and given its own block because it answers "what actually drives
          this person" with four specific examples a reader can check, rather
          than asserting an attitude.
        */}
        <div className="about-drive" data-motion="settle">
          <h3>{STORY.drive.title}</h3>
          <p>{STORY.drive.body}</p>
          <p>
            <strong>{STORY.drive.close}</strong>
          </p>
        </div>

        <div className="about-chapters-column">
          {/*
            The chapters, ordered first thing to now. Each names a field, a
            role, and what it left behind; together they are the "not a
            straight line" the headline claims, shown rather than asserted.
          */}
          <ol className="about-chapters" data-motion-group>
            {STORY.chapters.map((c) => (
              <li key={c.period} data-motion="rise">
                <span className="about-chapter-period">{c.period}</span>
                <div>
                  <strong>{c.title}</strong>
                  <p>{c.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="about-closing" data-motion="fade" data-motion-delay="160">{STORY.closing}</p>
          <p className="about-also" data-motion="fade" data-motion-delay="200">{STORY.also}</p>
        </div>
      </div>

      {/* 3. Footer band. */}
      <div className="about-foot">
        <div className="desk-visual" data-motion="settle">
          <FieldsBoard />
        </div>

        <div className="about-foot-side">
          <div className="about-facts" data-motion-group>
            {ABOUT_FACTS.map((f) => (
              <span className="about-fact" key={f} data-motion="rise">
                {f}
              </span>
            ))}
          </div>

          <div className="about-signature" data-motion="fade" data-motion-delay="200">
            <span className="signature" aria-hidden="true">
              {SITE.alias}
            </span>
            <small>
              {SITE.name}
              <br />
              {SITE.availability}
            </small>
          </div>
        </div>
      </div>
    </section>
  );
}
