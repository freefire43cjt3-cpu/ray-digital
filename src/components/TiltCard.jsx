import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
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

  const onMove = (e) => {
    if (!enabled || !ref.current) return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--tx", `${(0.5 - py) * max * 2}deg`);
    el.style.setProperty("--ty", `${(px - 0.5) * max * 2}deg`);
    el.style.setProperty("--gx", `${px * 100}%`);
    el.style.setProperty("--gy", `${py * 100}%`);
  };

  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty("--tx", "0deg");
    ref.current.style.setProperty("--ty", "0deg");
  };

  return (
    <div
      ref={ref}
      className={`tc ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </div>
  );
}