import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import useTilt from "../hooks/useTilt";
import "./TiltCard.css";

/* Glass card that tilts toward the pointer and follows it with a soft light.
   Reusable: wrap any content in <TiltCard>...</TiltCard>. */
export default function TiltCard({ children, className = "", max = 7 }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const enabled =
    !reduced &&
    typeof window !== "undefined" &&
    !window.matchMedia("(pointer: coarse)").matches;

  const tilt = useTilt(ref, { enabled, maxX: max * 2, maxY: max * 2, xVar: "--tx", yVar: "--ty" });

  return (
    <div
      ref={ref}
      className={`tc ${className}`}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
    >
      {children}
    </div>
  );
}