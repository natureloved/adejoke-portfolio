"use client";

import { useEffect } from "react";

/**
 * The motion conductor. Markup is server-rendered in its final state, so
 * with no JavaScript everything is simply visible. This component only
 * ever *adds* motion, and only for visitors who have not asked for
 * reduced motion:
 *
 * - [data-motion] elements are armed (pre-state) and revealed by an
 *   IntersectionObserver, staggered inside [data-motion-group] parents.
 * - [data-count] numbers count up to their real, rendered value.
 * - [data-parallax] elements drift against the scroll at a fraction of
 *   its speed, transform only, rAF-throttled, viewport-gated.
 *
 * The boot-check splash owns the first ten seconds of a first visit, so
 * nothing here starts until it lifts: the hero entrance is choreography
 * for the reveal, not motion spent behind an overlay. Repeat visits and
 * ?splash=0 start at once.
 *
 * Failsafes: anything still armed six seconds after arming is settled by
 * force, and reduced motion never arms at all (a CSS override also pins
 * [data-motion] to its final state under reduced motion).
 */

const STAGGER = [0, 60, 110, 170, 240, 320];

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

function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  const duration = 900;
  const start = performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    // Decelerate into the real number and land on it exactly.
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(target * eased));
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = String(target);
  };
  requestAnimationFrame(tick);
}

export default function Motion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    let cancelled = false;
    const cleanups: Array<() => void> = [];

    const run = async () => {
      await whenSplashLifts();
      if (cancelled) return;

      const root = document.documentElement;
      const items = Array.from(document.querySelectorAll<HTMLElement>("[data-motion]"));

      // Stagger inside groups: children of a [data-motion-group] share one
      // entrance, non-uniform delays, total under the 500ms budget.
      document.querySelectorAll("[data-motion-group]").forEach((group) => {
        group.querySelectorAll<HTMLElement>(":scope > [data-motion]").forEach((el, i) => {
          if (!el.dataset.motionDelay) {
            el.dataset.motionDelay = String(STAGGER[Math.min(i, STAGGER.length - 1)]);
          }
        });
      });

      items.forEach((el) => {
        const delay = Number(el.dataset.motionDelay ?? 0);
        if (delay) el.style.transitionDelay = `${delay}ms`;
        el.classList.add("motion-armed");
      });
      root.dataset.motionReady = "true";

      const settle = (el: HTMLElement) => {
        el.classList.add("is-in");
        el.querySelectorAll<HTMLElement>("[data-count]").forEach(countUp);
        if (el.dataset.count) countUp(el);
        // Clear the delay once landed so hover transitions stay instant,
        // and hand the element back to the standard UI duration.
        window.setTimeout(() => {
          el.style.transitionDelay = "";
          el.classList.add("motion-done");
        }, 1200);
      };

      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              settle(entry.target as HTMLElement);
              io.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.04, rootMargin: "0px 0px -6% 0px" },
      );
      items.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());

      // Failsafe: motion is an enhancement, never a gate. Anything the
      // observer somehow missed settles on its own.
      const failsafe = window.setTimeout(() => items.forEach(settle), 6000);
      cleanups.push(() => window.clearTimeout(failsafe));

      // Parallax: a fraction of scroll speed, transform only, and only
      // while the element is on screen. The factor is small on purpose;
      // depth through speed, never a theme park.
      const layers = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
      if (layers.length) {
        let ticking = false;
        const update = () => {
          ticking = false;
          for (const el of layers) {
            const rect = el.getBoundingClientRect();
            if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
            const factor = Number(el.dataset.parallax ?? 0.05);
            const offset =
              (rect.top + rect.height / 2 - window.innerHeight / 2) * -factor;
            el.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
          }
        };
        const onScroll = () => {
          if (!ticking) {
            ticking = true;
            requestAnimationFrame(update);
          }
        };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
        cleanups.push(() => {
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
        });
      }
    };

    void run();
    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}
