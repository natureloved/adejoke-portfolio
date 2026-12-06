"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HERO_PROOF, SITE } from "@/lib/site";
import { Icon } from "./ui";

const STORAGE_KEY = "splash-seen";
const AUTO_DISMISS_MS = 10000;
const LEAVE_MS = 220;
const LINE_STAGGER_MS = 120;

/*
 * The check lines are built from the same HERO_PROOF the hero shows, so the
 * opening can never drift from the page it opens. The result word says what
 * the number means here: the tests pass, and every demo and project carries
 * a link a visitor can open. These are statements about this page, not live
 * network probes, and they do not claim to be.
 */
const CHECKS = [
  { text: `${HERO_PROOF[0].value} ${HERO_PROOF[0].label}`, result: "green" },
  { text: `${HERO_PROOF[1].value} ${HERO_PROOF[1].label}`, result: "linked" },
  { text: `${HERO_PROOF[2].value} ${HERO_PROOF[2].label}`, result: "linked" },
];

/*
 * The same decision the pre-hydration script in layout.tsx makes, so the
 * two can never disagree and strand the page hidden. Reduced motion wins
 * over the force flag: the splash never shows to someone who asked for
 * less motion, even in a test.
 */
function shouldShow(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get("splash") === "0") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (params.get("splash") === "1") return true;
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === null;
  } catch {
    return true;
  }
}

type Phase = "deciding" | "open" | "leaving" | "gone";

export default function Splash() {
  const [phase, setPhase] = useState<Phase>("deciding");
  const [announced, setAnnounced] = useState("");
  const skipRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const dismissing = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissing.current) return;
    dismissing.current = true;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Storage unavailable: the splash simply shows again next visit.
    }
    document.documentElement.removeAttribute("data-splash");
    setAnnounced("Site open.");
    const heading = document.getElementById("hero-heading");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
    setPhase("leaving");
    timers.current.push(window.setTimeout(() => setPhase("gone"), LEAVE_MS));
  }, []);

  useEffect(() => {
    if (!shouldShow()) {
      document.documentElement.removeAttribute("data-splash");
      setPhase("gone");
      return;
    }
    setPhase("open");
    timers.current.push(window.setTimeout(dismiss, AUTO_DISMISS_MS));
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
  }, [dismiss]);

  useEffect(() => {
    if (phase !== "open") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [phase, dismiss]);

  /*
   * While the splash is up, the page behind it is inert and hidden from
   * assistive tech, the skip link included, and the page cannot scroll.
   * Everything is restored on dismiss and on unmount.
   */
  useEffect(() => {
    const covered = phase === "open" || phase === "leaving";
    const content = document.querySelector("[data-splash-content]");
    const skipLink = document.querySelector(".skip-link");
    if (content) {
      content.toggleAttribute("inert", covered);
      if (covered) content.setAttribute("aria-hidden", "true");
      else content.removeAttribute("aria-hidden");
    }
    if (skipLink) skipLink.toggleAttribute("inert", covered);
    document.body.classList.toggle("splash-open", covered);
    if (phase === "open") skipRef.current?.focus();
    return () => {
      content?.removeAttribute("inert");
      content?.removeAttribute("aria-hidden");
      skipLink?.removeAttribute("inert");
      document.body.classList.remove("splash-open");
    };
  }, [phase]);

  if (phase === "deciding") return null;
  if (phase === "gone") return <p role="status" className="sr-only">{announced}</p>;

  return (
    <>
      <div
        className="splash"
        data-leaving={phase === "leaving"}
        role="dialog"
        aria-modal="true"
        aria-label="Opening check"
        onClick={dismiss}
      >
        <div className="splash-inner">
          <p className="splash-name">{SITE.name}</p>
          <ul className="splash-checks">
            {CHECKS.map((c, i) => (
              <li
                className="splash-check"
                style={{ animationDelay: `${i * LINE_STAGGER_MS}ms` }}
                key={c.text}
              >
                <Icon name="i-check" />
                <span>{c.text}</span>
                <span className="splash-result">{c.result}</span>
              </li>
            ))}
          </ul>
          <p className="splash-note">
            Every claim on this page links to something you can check.
          </p>
        </div>
        <button
          ref={skipRef}
          type="button"
          className="btn btn-outline splash-skip"
          onClick={(e) => {
            e.stopPropagation();
            dismiss();
          }}
        >
          Skip
        </button>
      </div>
      <p role="status" className="sr-only">{announced}</p>
    </>
  );
}
