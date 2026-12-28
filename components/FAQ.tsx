import { GLOSSARY } from "@/lib/site";
import { Eyebrow, Icon, SectionTitle } from "./ui";

/**
 * Grouped and ordered hiring-first. The hire-for line leads Selected
 * work now, so the questions a hiring manager actually arrives with
 * (available? cost? timezone?) open the section, and the working-
 * together questions follow under their own subhead. The availability
 * answers stay collapsed until asked, so the section stays short on a phone.
 */
const QUESTION_GROUPS = [
  {
    title: "Hiring",
    items: [
      {
        q: "Are you available for new work?",
        a: "Yes. I am looking for full-stack product engineering work: web apps, payments and protocols, shipped end to end, as a contract or inside a team. I am a first-year radiography student, so I work alongside my studies and we agree weekly hours before we start. The live shop and the merchant router at the top of this page are the current evidence. I reply to everything that looks like a real problem, usually within a day or two.",
      },
      {
        q: "What does a project usually cost?",
        a: "It depends entirely on scope, so I quote after the first conversation rather than posting a fake range. Small, well-defined builds are quick to price. Anything touching money, auth, or data integrity needs real time in the estimate, and I would rather quote honestly and adjust than quote cheap and disappear.",
      },
      {
        q: "What is your timezone?",
        a: "West Africa Time, UTC+1. That overlaps comfortably with Europe in the morning and US Eastern in the afternoon, so a few hours of overlap is easy to arrange.",
      },
    ],
  },
  {
    title: "Working together",
    items: [
      {
        q: "Do you work with non-technical teams?",
        a: "Yes. ELARSAGE GADGETS is a phone shop, not a software team. I care about the problem and who it hurts, not which framework we land on. If a problem needs a spreadsheet and a process change rather than an app, I will say so.",
      },
      {
        q: "Can you work with an existing codebase?",
        a: "Often, and it is my preferred kind of work. I start by reading the code and running it, then write down what I found before changing anything. You get that write-up whether or not we continue.",
      },
      {
        q: "Do you offer a technical audit?",
        a: "Yes. A fixed-scope review of a contract, a system, or a codebase, delivered as a prioritised findings document you can act on or hand to someone else. If the honest answer is that your project is fine, that is what the report says.",
      },
      {
        q: "How do you handle AI in your work?",
        a: "I use it as a tool and I say so. Anything an agent does on a user's behalf is built to be auditable afterwards, and I will tell you which parts were generated and which parts are my own decisions. I do not ship model output I have not read.",
      },
      {
        q: "What if the project does not work?",
        a: "Then we find out early, which is the entire point of the process on this page. You keep everything I produce, the code is yours, and you get an honest account of what failed and why.",
      },
    ],
  },
] as const;

const QUESTION_COUNT = QUESTION_GROUPS.reduce((n, g) => n + g.items.length, 0);

/**
 * Two lists in one section, which is what made the old layout feel crowded:
 * the questions and the glossary were stacked end to end in a single column,
 * separated by a subhead, so a reader met 8 open questions and then 13 more
 * with nothing to mark the boundary.
 *
 * The two lists are now siblings at the same level - a question column and a
 * glossary column - each with its own heading and its own count. The glossary
 * keeps its terms in link-target form, because `Gloss` in a case study points
 * at `#faq-<term>` by id and nothing about the layout may break that. The
 * glossary is the plain register's tool and stays fully visible in both
 * reading modes; the toggle never hides a definition.
 */
export default function FAQ() {
  return (
    <section className="container faq-section" id="faq" aria-labelledby="faqHeading">
      <div className="faq-grid">
        <div className="faq-intro">
          <Eyebrow>06 Questions</Eyebrow>
          <SectionTitle id="faqHeading">
            Everything else, <em>answered.</em>
          </SectionTitle>
          <p data-motion="rise" data-motion-delay="120">
            The questions I get most, hiring first, plus the few terms this page
            still uses, defined in one sentence each. No account required, no email gate.
          </p>
          <a className="text-link" href="#contact">
            Ask something else
            <Icon name="i-arrow-up-right" />
          </a>
        </div>

        <div className="faq-column">
          <div className="faq-column-head">
            <h3 className="faq-column-title">
              <Icon name="i-message" />
              Questions
            </h3>
            <span className="faq-column-count">{QUESTION_COUNT}</span>
          </div>
          {QUESTION_GROUPS.map((group) => (
            <div className="faq-group" key={group.title}>
              <h4 className="faq-group-title">
                {group.title}
                <span className="faq-group-count">{group.items.length}</span>
              </h4>
              <div data-motion-group>
                {group.items.map((f) => (
                  <details
                    className="faq-item"
                    key={f.q}
                    data-motion="rise"
                  >
                    <summary>
                      {f.q}
                      <Icon name="i-chevron" />
                    </summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/*
          The glossary gets its own column rather than trailing the questions.
          The intro already says the jargon is "defined in one sentence each",
          so repeating "in plain English" in the heading said the same thing
          twice and made the heading longer than the terms it introduced.
        */}
        <div className="faq-column">
          <div className="faq-column-head">
            <h3 className="faq-column-title">
              <Icon name="i-message" />
              Glossary
            </h3>
            <span className="faq-column-count">{GLOSSARY.length}</span>
          </div>
          <div data-motion-group>
            {GLOSSARY.map((g) => (
              <details
                className="faq-item"
                key={g.term}
                data-motion="rise"
                id={`faq-${g.term.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <summary>
                  {g.term}
                  <Icon name="i-chevron" />
                </summary>
                <p>{g.def}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
