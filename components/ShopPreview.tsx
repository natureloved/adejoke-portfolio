"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A live preview of the ELARSAGE shop, embedded rather than photographed.
 * A screenshot could not be captured from the build VM (its browser
 * cannot reach the shop), and a fabricated render presented as a capture
 * would break this page's one rule. The shop sends no framing headers,
 * so the preview is the shop itself, scaled into a browser frame.
 *
 * The iframe mounts only when the callout approaches the viewport, so a
 * visitor who never scrolls here never pays for the shop's page weight.
 * It is pointer-events: none and out of the tab order: the Live button
 * beside it stays the one link, exactly as the tests assert.
 */

const SHOP_URL = "https://elarsage-gadgets.vercel.app";
const FRAME_W = 1200;
const FRAME_H = 820;

export default function ShopPreview() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const resize = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / FRAME_W);
    });
    resize.observe(frame);

    if (!("IntersectionObserver" in window)) {
      setMounted(true);
      return () => resize.disconnect();
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          io.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(frame);
    return () => {
      resize.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div className="shop-preview" data-parallax="0.035">
      <div className="shop-preview-chrome" aria-hidden="true">
        <span className="window-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="shop-preview-host">
          <span className="shop-preview-dot" />
          elarsage-gadgets.vercel.app
        </span>
        <span className="shop-preview-live">Live preview</span>
      </div>
      <div className="shop-preview-frame" ref={frameRef}>
        {mounted ? (
          <div className="shop-preview-pan" aria-hidden="true">
            <iframe
              className="shop-preview-iframe"
              src={SHOP_URL}
              title="Live preview of the ELARSAGE GADGETS shop"
              width={FRAME_W}
              height={FRAME_H}
              loading="lazy"
              tabIndex={-1}
              style={{ transform: `scale(${scale})` }}
            />
          </div>
        ) : (
          <p className="shop-preview-loading" aria-hidden="true">
            ELARSAGE GADGETS
            <small>The live shop loads here as you reach it.</small>
          </p>
        )}
      </div>
    </div>
  );
}
