import Image from "next/image";
import Link from "next/link";
import type { Flagship } from "@/data/work";
import LivePreview from "./LivePreview";
import { Eyebrow, Icon } from "./ui";

export default function CaseStudy({ project }: { project: Flagship }) {
  return (
    <article className="case-page">
      <div className="case-header">
        <Link className="case-back" href="/#work">
          <Icon name="i-arrow-left" />
          Back to work
        </Link>
        <Eyebrow>
          {project.number} {project.role}
        </Eyebrow>
        <h1 className="case-title" id="case-title">
          {project.name}
        </h1>
        <p className="case-subtitle">{project.headline}</p>
      </div>

      {project.shot && project.links.live ? (
        <LivePreview
          url={project.links.live}
          name={project.name}
          shot={project.shot}
          allowLive={project.preview === true}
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
            <h2>What it actually does</h2>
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
                <h2>How it is built</h2>
                {project.tech.how.slice(0, 2).map((h) => (
                  <p key={h.title}>
                    <strong>{h.title}.</strong> {h.body}
                  </p>
                ))}
              </>
            ) : null}

            {project.tech.hard.length > 0 ? (
              <>
                <h2>What was hard about it</h2>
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
              <div className="case-fact">
                <dt>Context</dt>
                <dd>{project.context}</dd>
              </div>
              <div className="case-fact">
                <dt>Year</dt>
                <dd>{project.year}</dd>
              </div>
              {project.proof.map((p) => (
                <div className="case-fact" key={p.label}>
                  <dt>{p.label}</dt>
                  <dd>
                    {p.href ? (
                      <a href={p.href} target="_blank" rel="noopener noreferrer">
                        {p.value}
                      </a>
                    ) : (
                      p.value
                    )}
                  </dd>
                </div>
              ))}
              <div className="case-fact case-fact-stack">
                <dt>Stack</dt>
                <dd>
                  <div className="project-tags">
                    {project.tech.stack.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </dd>
              </div>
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
            <Link className="btn btn-outline" href="/#work">
              <Icon name="i-arrow-left" />
              Back to work
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
