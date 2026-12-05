"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./ui";

/**
 * Money in motion: a Lighnib payment travelling and settling into a
 * verifiable receipt.
 *
 * Everything shown is a simulation on test sats. Amounts convert at the
 * demo snapshot rate, ₦84,000,000 per BTC, checked 20 Nov 2026
 * (100 sats = ₦84), and the receipt says so. No merchant name, product
 * or receipt number is invented: the receipt shows the amount, the
 * naira equivalent, the settled state, and the test-sats label.
 *
 * The journey plays once on load, then rests on the receipt. The visitor
 * can pick an amount and send again. With scripting off, the settled
 * receipt is server-rendered and visible, and the send controls only
 * appear after hydration, so there is never a dead button. With reduced
 * motion, the journey never runs and the settled receipt is shown at
 * once.
 */

const AMOUNTS = [
  { sats: 100, naira: 84 },
  { sats: 500, naira: 420 },
  { sats: 1000, naira: 840 },
] as const;

type Phase = "sending" | "travelling" | "settling" | "settled";

const STATUS: Record<Phase, string> = {
  sending: "Sending from your wallet.",
  travelling: "Travelling on the Lightning rail.",
  settling: "Settling at the merchant till.",
  settled: "Settled. Bound to the purchase.",
};

export default function HeroJourney() {
  const [amount, setAmount] = useState<(typeof AMOUNTS)[number]>(AMOUNTS[0]);
  const [phase, setPhase] = useState<Phase>("settled");
  const [mounted, setMounted] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const coinRef = useRef<HTMLSpanElement>(null);
  const walletMarkRef = useRef<HTMLSpanElement>(null);
  const tillMarkRef = useRef<HTMLSpanElement>(null);
  const phaseRef = useRef<Phase>("settled");
  const playedRef = useRef(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    setMounted(true);
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) return;
    const timer = window.setTimeout(() => {
      if (!playedRef.current && phaseRef.current === "settled") {
        playedRef.current = true;
        setPhase("sending");
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (phase === "sending") {
      const timer = window.setTimeout(() => setPhase("travelling"), 350);
      return () => window.clearTimeout(timer);
    }
    if (phase === "travelling") {
      const timer = window.setTimeout(() => setPhase("settling"), 950);
      return () => window.clearTimeout(timer);
    }
    if (phase === "settling") {
      const timer = window.setTimeout(() => setPhase("settled"), 500);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [phase]);

  useEffect(() => {
    if (phase !== "travelling") return undefined;
    const coin = coinRef.current;
    const track = trackRef.current;
    const walletMark = walletMarkRef.current;
    const tillMark = tillMarkRef.current;
    if (!coin || !track || !walletMark || !tillMark) return undefined;
    const trackBox = track.getBoundingClientRect();
    const startX =
      walletMark.getBoundingClientRect().left +
      walletMark.offsetWidth / 2 -
      trackBox.left -
      coin.offsetWidth / 2;
    const endX =
      tillMark.getBoundingClientRect().left +
      tillMark.offsetWidth / 2 -
      trackBox.left -
      coin.offsetWidth / 2;
    const midX = (startX + endX) / 2;
    const animation = coin.animate(
      [
        { transform: `translate(${startX}px, -50%)` },
        {
          transform: `translate(${midX}px, calc(-50% - 18px))`,
          offset: 0.5,
        },
        { transform: `translate(${endX}px, -50%)` },
      ],
      {
        duration: 950,
        easing: "cubic-bezier(0.77, 0, 0.175, 1)",
        fill: "forwards",
      },
    );
    return () => animation.cancel();
  }, [phase]);

  const running = phase !== "settled";

  const send = () => {
    if (running) return;
    playedRef.current = true;
    setPhase("sending");
  };

  const walletDone = phase !== "sending";
  const railDone = phase === "settling" || phase === "settled";
  const tillDone = phase === "settled";

  return (
    <div className="journey" aria-label="A Lighnib payment settling, simulated">
      <div className="journey-wallet">
        <span className="journey-wallet-icon" aria-hidden="true">
          <Icon name="i-wallet" />
        </span>
        <div>
          <strong>Your wallet</strong>
          <span>Daily budget ₦50,000</span>
        </div>
      </div>

      <div className="journey-rail" ref={trackRef}>
        <span className="journey-track" aria-hidden="true" />
        {phase === "travelling" ? (
          <span className="journey-coin" ref={coinRef} aria-hidden="true">
            {amount.sats}
          </span>
        ) : null}
        <div className={`journey-station${walletDone ? " is-done" : ""}`}>
          <span
            className="journey-station-mark"
            ref={walletMarkRef}
            aria-hidden="true"
          >
            <Icon name="i-wallet" />
          </span>
          <span>Wallet</span>
        </div>
        <div className={`journey-station${railDone ? " is-done" : ""}`}>
          <span className="journey-station-mark" aria-hidden="true">
            <Icon name="i-sparkle" />
          </span>
          <span>Lightning rail</span>
        </div>
        <div className={`journey-station${tillDone ? " is-done" : ""}`}>
          <span
            className="journey-station-mark"
            ref={tillMarkRef}
            aria-hidden="true"
          >
            <Icon name="i-bag" />
          </span>
          <span>Merchant till</span>
        </div>
      </div>

      <div className={`journey-receipt${running ? " is-pending" : ""}`}>
        <div className="journey-receipt-head">
          <span className="journey-receipt-check" aria-hidden="true">
            <Icon name="i-check" />
          </span>
          <strong>Receipt</strong>
        </div>
        <p className="journey-receipt-amount">
          {amount.sats} sats <span>(₦{amount.naira})</span>
        </p>
        <p className="journey-receipt-status" role="status">
          {STATUS[phase]}
        </p>
        <p className="journey-receipt-fine">
          Test sats on Mutinynet. Rate snapshot 20 Nov 2026.
        </p>
      </div>

      {mounted ? (
        <div className="journey-controls">
          <div
            className="journey-amounts"
            role="group"
            aria-label="Choose a test amount"
          >
            {AMOUNTS.map((a) => (
              <button
                key={a.sats}
                type="button"
                className="journey-chip"
                aria-pressed={amount.sats === a.sats}
                disabled={running}
                onClick={() => setAmount(a)}
              >
                {a.sats} sats
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn journey-send"
            disabled={running}
            onClick={send}
          >
            {running ? "Sending…" : `Send ${amount.sats} sats`}
          </button>
          <p className="journey-honesty">A simulation. No real money moves.</p>
        </div>
      ) : null}

      <p className="journey-drawbound">
        <a href="#work">DrawBound below does the same for credit.</a>
      </p>
    </div>
  );
}
