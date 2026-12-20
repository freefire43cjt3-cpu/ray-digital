import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import useTilt from "../hooks/useTilt";
import "./ServiceCard3D.css";

/* One 3D glass service card.
   - tilts toward the mouse on desktop
   - the visual (children) floats in front of the glass for real depth */
export default function ServiceCard3D({
  num,
  title,
  text,
  tone = "a",
  delay = 0,
  onEnquire,
  children,
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const canTilt =
    !reduced &&
    typeof window !== "undefined" &&
    !window.matchMedia("(pointer: coarse)").matches;

  const tilt = useTilt(ref, { enabled: canTilt, maxX: 14, maxY: 16 });

  return (
    <div className="sv-float" style={{ "--delay": `${delay}s` }}>
      <article
        ref={ref}
        className={`sv-card sv-card--${tone}`}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
      >
        <span className="sv-glass" aria-hidden="true" />
        <span className="sv-edge" aria-hidden="true" />
        <span className="sv-shine" aria-hidden="true" />

        <div className="sv-stage" aria-hidden="true">
          {children}
        </div>

        <div className="sv-body">
          <span className="sv-num">{num}</span>
          <h3 className="sv-title">{title}</h3>
          <p className="sv-text">{text}</p>
          <a href="#contact" className="sv-link" onClick={onEnquire}>
            <span>Enquire</span>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </article>
    </div>
  );
}