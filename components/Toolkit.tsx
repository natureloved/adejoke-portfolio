import { Icon } from "./ui";

/**
 * A strip of the tools actually used across the work below. Deliberately short:
 * a longer list reads as padding rather than evidence. Every entry must be used
 * by a project on this page.
 */
type Tool = { label: string; mark?: string; icon?: string };

const TOOLS: Tool[] = [
  { label: "TypeScript", icon: "i-code" },
  { label: "Next.js", mark: "N" },
  { label: "React", mark: "⚛" },
  { label: "Tailwind", mark: "T" },
  { label: "Fastify", mark: "F" },
  { label: "Prisma", mark: "P" },
  { label: "Postgres", icon: "i-layers" },
  { label: "Lightning", mark: "₿" },
  { label: "Tachi", mark: "T" },
  { label: "Solana", mark: "S" },
];

export default function Toolkit() {
  return (
    <div className="container toolkit">
      <p className="toolkit-label">The toolkit</p>
      <ul data-motion-group>
        {TOOLS.map((t) => (
          <li className="tool" key={t.label} data-motion="fade">
            {"mark" in t && t.mark ? (
              <span className="next-mark" aria-hidden="true">
                {t.mark}
              </span>
            ) : (
              <Icon name={t.icon ?? "i-code"} />
            )}
            {t.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
