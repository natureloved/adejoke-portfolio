"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

/**
 * Project preview. The default is a real screenshot of the live deployment,
 * so the page never auto-loads third-party iframes. Desktop visitors can
 * opt into a live iframe with "Load live preview". Lighnib never offers
 * that control: its previous embed reached a dead tunnel and leaked
 * connection errors onto this page.
 *
 * The iframe, when loaded, stays pointer-events: none and out of the tab
 * order. The Live link beside the preview is the way in.
 */

const FRAME_W = 1200;
const FRAME_H = 820;

export interface LivePreviewProps {
  url: string;
  name: string;
  shot: { src: string; alt: string };
  /** When false, the live iframe control is omitted (Lighnib). */
  allowLive?: boolean;
  variant?: "framed" | "bare";
  parallax?: number;
  className?: string;
  priority?: boolean;
}

function hostLabel(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function shortHost(url: string): string {
  const host = hostLabel(url);
  const first = host.split(".")[0] ?? host;
  return first;
}

export default function LivePreview({
  url,
  name,
  shot,
  allowLive = true,
  variant = "framed",
  parallax,
  className = "",
  priority = false,
}: LivePreviewProps) {
  const [live, setLive] = useState(false);
  const [scale, setScale] = useState(0.5);
  const [canOfferLive, setCanOfferLive] = useState(false);
  const host = hostLabel(url);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 781px) and (pointer: fine)");
    const update = () => setCanOfferLive(allowLive && desktop.matches);
    update();
    desktop.addEventListener("change", update);
    return () => desktop.removeEventListener("change", update);
  }, [allowLive]);

  useEffect(() => {
    if (!live) return;
    const frame = document.querySelector<HTMLElement>(`[data-preview="${name}"] .live-preview-frame`);
    if (!frame) return;
    const resize = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / FRAME_W);
    });
    resize.observe(frame);
    return () => resize.disconnect();
  }, [live, name]);

  return (
    <div
      className={`live-preview ${className}`.trim()}
      data-parallax={parallax}
      data-preview={name}
    >
      {variant === "framed" ? (
        <div className="live-preview-chrome">
          <span className="window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="live-preview-host">
            <span className="live-preview-dot" aria-hidden="true" />
            <span className="live-preview-host-full">{host}</span>
            <span className="live-preview-host-short">{shortHost(url)}</span>
          </span>
          <span className="live-preview-live">{live ? "Live preview" : "Screenshot"}</span>
        </div>
      ) : null}
      <div className="live-preview-frame">
        {live ? (
          <div className="live-preview-pan" aria-hidden="true">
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
          <Image
            className="live-preview-shot"
            src={shot.src}
            alt={shot.alt}
            width={1200}
            height={750}
            sizes="(max-width: 600px) 100vw, (max-width: 780px) 50vw, 720px"
            priority={priority}
          />
        )}
      </div>
      {canOfferLive && !live ? (
        <button
          type="button"
          className="live-preview-load"
          onClick={() => setLive(true)}
        >
          Load live preview
        </button>
      ) : null}
    </div>
  );
}
