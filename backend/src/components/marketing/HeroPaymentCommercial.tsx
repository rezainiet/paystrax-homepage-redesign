"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { SettlementCycleIcon } from "@/components/icons/StatusIcons";
import "./payment-illustration.css";

export function HeroPaymentCommercial() {
  const art = useRef<HTMLElement>(null);
  const uid = useId().replace(/:/g, "");
  const [paused, setPaused] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const followPreference = () => setPaused(motion.matches);
    followPreference();
    motion.addEventListener("change", followPreference);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (art.current) observer.observe(art.current);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", followPreference);
    };
  }, []);

  const color = (name: string) => "url(#" + uid + name + ")";
  const running = !paused && visible;

  return (
    <figure ref={art} className="cp-plate" data-running={running}>
      <div className="cp-plate-head">
        <div className="cp-plate-title">
          <span className="cp-plate-dot" aria-hidden="true" />
          <span>Illustrative payment flow</span>
        </div>
        <button
          type="button"
          className="cp-motion-btn"
          aria-pressed={paused}
          aria-label={paused ? "Play payment flow illustration" : "Pause payment flow illustration"}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? (
            <>
              <Play size={13} aria-hidden="true" />
              <span>Play</span>
            </>
          ) : (
            <>
              <Pause size={13} aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      </div>

      <svg
        className="cp-plate-art"
        viewBox="0 0 640 278"
        role="img"
        aria-label="Three-stage payment flow diagram: 01 Checkout at a contactless terminal, 02 Routing through a clearing arch, and 03 Payment confirmed receipt. Settlement occurs separately."
      >
        <defs>
          <linearGradient id={uid + "slate"} x2="0.8" y2="1">
            <stop stopColor="#626a62" />
            <stop offset="1" stopColor="#252e2a" />
          </linearGradient>
          <linearGradient id={uid + "clay"} x2="1" y2="0.9">
            <stop stopColor="#efac83" />
            <stop offset=".5" stopColor="#d1734a" />
            <stop offset="1" stopColor="#a44f33" />
          </linearGradient>
          <linearGradient id={uid + "paper"} x2="0.2" y2="1">
            <stop stopColor="#fffdf3" />
            <stop offset=".7" stopColor="#f1ebd9" />
            <stop offset="1" stopColor="#d6cfb9" />
          </linearGradient>
          <pattern id={uid + "mesh"} width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r=".8" fill="#a9a69a" />
          </pattern>
        </defs>

        <rect x="8" y="8" width="624" height="258" rx="8" fill={color("mesh")} opacity=".48" />

        {/* Architectural clearing conduit + static directional chevrons (readable when paused) */}
        <g fill="none" stroke="#a9a796" strokeWidth="1">
          <path d="m28 202 108 52 178-92 169 82 131-65" strokeDasharray="3 5" />
          <path d="m98 176 76 36 143-74 144 69 97-48" strokeWidth="5.5" stroke="#c7c6b7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m98 176 76 36 143-74 144 69 97-48" strokeWidth="1.8" stroke="#5d6e5a" strokeLinecap="round" strokeLinejoin="round" />
          <path
            className="cp-route-pulse"
            d="m98 176 76 36 143-74 144 69 97-48"
            strokeWidth="3.6"
            stroke="#c95b30"
            strokeDasharray="22 516"
            strokeLinecap="round"
          />
          {/* Static directional chevrons between Stage 01->02 and 02->03 */}
          <path d="m206 196 10-5-4 10" stroke="#7c4731" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m410 183 10 5-10 3" stroke="#1f5841" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Stage 01 — Contactless payment terminal + lifted card */}
        <g strokeLinejoin="round">
          <path d="m32 159 89-46 91 44-88 48z" fill="#505447" opacity=".15" transform="translate(4 12)" />
          <path d="m36 151 90-47 78 37v18l-90 48-78-38z" fill="#1e2824" />
          <path d="m36 151 90-47 78 37-90 48z" fill={color("slate")} />
          <path d="m114 189 90-48v18l-90 48z" fill="#444d45" />
          <g transform="matrix(.94 -.49 .94 .45 46 148)">
            <rect width="81" height="34" rx="4" fill="#131d18" />
            <rect x="4" y="4" width="73" height="26" rx="2" fill="#ced9be" />
            <path d="M12 13h35m-35 7h22" stroke="#58694c" strokeWidth="3" strokeLinecap="round" />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={"translate(" + i * 24 + " 40)"}>
                <rect width="19" height="7" rx="2" fill="#91998c" />
                <rect y="11" width="19" height="7" rx="2" fill={i === 2 ? "#a6bba0" : "#91998c"} />
              </g>
            ))}
          </g>
          <g className="cp-hover-card">
            <g transform="matrix(.91 -.47 .86 .43 42 103)">
              <rect y="3" width="113" height="62" rx="7" fill="#653d2e" />
              <rect width="113" height="62" rx="7" fill={color("clay")} />
              <rect x="12" y="14" width="21" height="14" rx="3" fill="#eacb93" stroke="#9f8056" />
              <path d="M17 14v14m9-14v14m-14-7h21" stroke="#ab8b61" />
              <path d="M14 46h47m8 0h11" stroke="#ffdfbe" strokeWidth="3" strokeLinecap="round" />
              <path d="M90 13q7 7 0 14m5-17q10 10 0 20" fill="none" stroke="#f8d4b7" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>

          {/* Stage 02 — Ceramic routing arch on isometric plinth */}
          <path d="m228 137 83-45 92 43-84 47z" fill="#535446" opacity=".16" transform="translate(5 12)" />
          <path d="m225 125 82-43 92 43v13l-82 45-92-44z" fill="#9d9c88" />
          <path d="m225 125 82-43 92 43-82 44z" fill="#dddac8" />
          <path d="m317 169 82-44v13l-82 45z" fill="#b7b7a1" />
          <path d="M260 127V83c0-35 24-56 45-46l24 12c-25-11-47 10-47 45v44z" fill="#e7a07a" />
          <path
            d="M282 138V94c0-38 26-59 50-43 20 12 30 37 30 65v18l-18 10v-30c0-19-5-35-16-42-13-8-27 5-27 27v50z"
            fill={color("clay")}
          />
          <path d="m301 149 14-8v-39c0-11 4-21 11-26-13-6-25 9-25 23z" fill="#763e2a" />
          <path d="m268 132 12 6m62 8 17-9" stroke="#83583e" strokeWidth="3" strokeLinecap="round" />
          <g fill="#5b6652">
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={326 + 9 * i} cy={160 - 4.5 * i} r="2.2" />
            ))}
          </g>

          {/* Stage 03 — Confirmed receipt rising from dark-pine clearing plinth */}
          <path d="m429 178 83-43 94 45-83 46z" fill="#555b49" opacity=".17" transform="translate(3 10)" />
          <path d="m422 168 84-44 94 45v14l-85 44-93-46z" fill="#2b3f34" />
          <path d="m422 168 84-44 94 45-85 44z" fill="#5b755d" />
          <path d="m515 213 85-44v14l-85 44z" fill="#3b5343" />
          <path d="m450 166 58-30 50 24-58 31z" fill="#173225" />
          <g className="cp-receipt">
            <path
              d="M461 153c8-5 10-16 10-30V77c0-9 3-16 10-20l64 29c-8 6-8 16-8 23v48c0 10-4 20-12 25z"
              fill={color("paper")}
              stroke="#b4b2a1"
            />
            <path d="m481 58 59 27 4 2 8-4-62-29z" fill="#fffdf6" />
            <g transform="matrix(.88 .42 0 1 483 81)">
              <circle cx="13" cy="10" r="12" fill="#174c3b" />
              <path d="m7 10 4 4 8.5-9" stroke="#fffcee" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M0 34h48m-48 8h31m-31 12h43" stroke="#9e9c89" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* Ground stage index pills — visible at rest and with motion paused */}
        <g fontFamily="var(--font-brand-mono), ui-monospace, monospace" fontSize="10" fontWeight="700">
          <g transform="translate(96 226)">
            <rect width="26" height="18" rx="4" fill="#111110" />
            <text x="13" y="12.5" textAnchor="middle" fill="#F5F3EE">01</text>
          </g>
          <g transform="translate(304 198)">
            <rect width="26" height="18" rx="4" fill="#B13C20" />
            <text x="13" y="12.5" textAnchor="middle" fill="#FFFDF7">02</text>
          </g>
          <g transform="translate(502 232)">
            <rect width="26" height="18" rx="4" fill="#174C3B" />
            <text x="13" y="12.5" textAnchor="middle" fill="#F5F3EE">03</text>
          </g>
        </g>
      </svg>

      <figcaption>
        <ol className="cp-plate-steps">
          <li>
            <span className="cp-step-num">01</span>
            <span>Checkout</span>
          </li>
          <li>
            <span className="cp-step-num is-route">02</span>
            <span>Routing</span>
          </li>
          <li>
            <span className="cp-step-num is-confirm">03</span>
            <span>Payment confirmed</span>
          </li>
        </ol>
        <div className="cp-settlement-note">
          <SettlementCycleIcon className="h-4 w-4 text-[#174C3B]" />
          <p>
            <strong>Settlement is separate:</strong> payout timing and reserves follow under the merchant’s agreed terms.
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

export function SettlementFold() {
  return (
    <svg className="cp-footer-fold" viewBox="0 0 190 100" aria-hidden="true" focusable="false">
      {[2, 1, 0].map((i) => (
        <g key={i} transform={"translate(0 " + i * 9 + ")"}>
          <path
            d="m8 46 95-42 78 32-95 44z"
            fill={["#7e8979", "#5d6a5c", "#4e594f"][i]}
            stroke="#a3aa96"
          />
          <path d="m8 46 78 34 95-44v4L86 84 8 50z" fill="#38453c" />
        </g>
      ))}
      <path d="m59 39 46-20 33 14-46 21z" fill="none" stroke="#e2e0c8" />
      <path d="m93 48 42-19 7 3-42 19z" fill="#ec8760" />
    </svg>
  );
}
