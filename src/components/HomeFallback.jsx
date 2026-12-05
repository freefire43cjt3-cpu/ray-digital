import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import rayLogo from "../assets/ray-log.png";
import "./HomeFallback.css";

export default function HomeFallback() {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || window.matchMedia("(pointer: coarse)").matches) {
      return undefined;
    }
    const onMove = (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.setProperty("--ry", `${x * 18}deg`);
      el.style.setProperty("--rx", `${-y * 12}deg`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  return (
    <div className="hf" ref={ref} aria-hidden="true">
      <div className="hf__stage">
        <div className="hf__ring" />
        <div className="hf__layer hf__layer--2" />
        <div className="hf__layer hf__layer--1" />
        <div className="hf__window">
          <div className="hf__bar">
            <i />
            <i />
            <i />
            <b />
          </div>
          <div className="hf__body">
            <div className="hf__text">
              <div className="hf__line hf__line--lg" />
              <div className="hf__line hf__line--md" />
              <div className="hf__line" />
              <div className="hf__line hf__line--sm" />
              <div className="hf__btn" />
            </div>
            <div className="hf__img">
              <img src={rayLogo} alt="RAY DIGITAL" draggable="false" />
            </div>
          </div>
          <div className="hf__cards">
            <div />
            <div />
            <div />
          </div>
        </div>
        <span className="hf__star" />
        <span className="hf__orb" />
      </div>
    </div>
  );
}