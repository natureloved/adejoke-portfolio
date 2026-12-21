"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A live preview of a real deployment, embedded rather than photographed.
 * The ELARSAGE shop got this treatment first because a screenshot could
 * not be captured from the build VM and a fabricated render presented
 * as a capture would break this page's one rule. The user loved it, so
 * every project whose live site allows framing gets the same: the site
 * itself, scaled into a browser frame. Framing headers were checked
 * per project on 2026-12-21; Acadex (X-Frame-Options: DENY) and
 * DrawBound (frame-ancestors 'none') refuse embedding and keep real
 * screenshots instead. See
 * docs/satsloom-flagship-previews-design-contract.md.
 *
 * Performance is the constraint: seven live iframes would crush a
 * phone on Nigerian mobile data if they loaded eagerly. A preview
 * mounts only when it approaches the viewport, the hero preview
 * additionally waits for the boot-check splash to lift, and the slow
 * pan pauses while its frame is off-screen so off-screen previews
 * cost no compositing. Once mounted a preview is never unmounted:
 * remounting would re-download the embedded page on every scroll
 * back, which costs more data than keeping it.
 *
 * The iframe is pointer-events: none and out of the tab order, inside
 * an aria-hidden wrapper: it is evidence you look at, and the Live
 * link beside it stays the way in.
 */

const FRAME_W = 1200;
const FRAME_H = 820;

function splashGone(): boolean {
  return !document.documentElement.hasAttribute("data-splash");
}

function whenSplashLifts(): Promise<void> {
  if (splashGone()) return Promise.resolve();
  return new Promise((resolve) => {
    const observer = new MutationObserver(() => {
      if (splashGone()) {
        observer.disconnect();
        resolve();
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-splash"],
    });
    // The splash lifts by 10.2s at the latest; never wait past that.
    window.setTimeout(() => {
      observer.disconnect();
      resolve();
    }, 11_000);
  });
}

export interface LivePreviewProps {
  /** The live deployment to embed. */
  url: string;
  /** Project name, for the iframe title and the loading placeholder. */
  name: string;
  /** One line under the name while the preview loads. */
  loadingNote?: string;
  /**
   * "framed" renders the browser chrome (dots, host, Live preview
   * chip) above the frame. "bare" is the frame alone, for surfaces
   * that already carry their own chrome (the hero art board).
   */
  variant?: "framed" | "bare";
  /** Scroll parallax factor, callout only. */
  parallax?: number;
  /** Wait for the boot-check splash before mounting (hero only). */
  deferUntilSplash?: boolean;
  className?: string;
}

export default function LivePreview({
  url,
  name,
  loadingNote = "The live site loads here as you reach it.",
  variant = "framed",
  parallax,
  deferUntilSplash = false,
  className = "",
}: LivePreviewProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [scale, setScale] = useState(0.5);
  const host = url.replace(/^https?:\/\//, "").replace(/\/$/, "");

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let cancelled = false;

    const resize = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / FRAME_W);
    });
    resize.observe(frame);

    const mount = () => {
      if (deferUntilSplash) {
        void whenSplashLifts().then(() => {
          if (!cancelled) setMounted(true);
        });
      } else {
        setMounted(true);
      }
    };

    if (!("IntersectionObserver" in window)) {
      mount();
      return () => {
        cancelled = true;
        resize.disconnect();
      };
    }

    // Mount on approach, once. A separate observer keeps the pan
    // paused while the frame is off-screen.
    const approach = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          mount();
          approach.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    approach.observe(frame);

    const visibility = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setOnScreen(e.isIntersecting);
      },
      { rootMargin: "80px 0px" },
    );
    visibility.observe(frame);

    return () => {
      cancelled = true;
      resize.disconnect();
      approach.disconnect();
      visibility.disconnect();
    };
  }, [deferUntilSplash]);

  return (
    <div
      className={`live-preview ${className}`.trim()}
      data-parallax={parallax}
      data-preview={name}
    >
      {variant === "framed" ? (
        <div className="live-preview-chrome" aria-hidden="true">
          <span className="window-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="live-preview-host">
            <span className="live-preview-dot" />
            {host}
          </span>
          <span className="live-preview-live">Live preview</span>
        </div>
      ) : null}
      <div className="live-preview-frame" ref={frameRef}>
        {mounted ? (
          <div
            className={`live-preview-pan${onScreen ? "" : " is-offscreen"}`}
            aria-hidden="true"
          >
            <iframe
              className="live-preview-iframe"
              src={url}
              title={`Live preview of ${name}`}
              width={FRAME_W}
              height={FRAME_H}
              loading="lazy"
              tabIndex={-1}
              style={{ transform: `scale(${scale})` }}
            />
          </div>
        ) : (
          <p className="live-preview-loading" aria-hidden="true">
            {name}
            <small>{loadingNote}</small>
          </p>
        )}
      </div>
    </div>
  );
}
