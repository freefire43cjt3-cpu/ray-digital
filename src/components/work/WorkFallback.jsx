import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DESKTOP, paintDesktop, paintImageCover, resolveSrc } from "./ScreenArt";
import "./WorkFallback.css";

/* Shown when WebGL is not available (or the 3D scene fails to start).
   A CSS 3D browser window that holds the same preview or screenshot. */

function Preview({ project }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paintDesktop(ctx, project);

    let alive = true;
    if (project.image) {
      const img = new Image();
      img.onload = () => {
        if (!alive) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        paintImageCover(ctx, img, canvas.width, canvas.height);
      };
      img.src = resolveSrc(project.image);
    }
    return () => {
      alive = false;
    };
  }, [project]);

  return <canvas ref={ref} width={DESKTOP.w} height={DESKTOP.h} />;
}

const variants = {
  enter: (d) => ({ opacity: 0, x: d * 120, rotateY: d * -28, scale: 0.9 }),
  center: { opacity: 1, x: 0, rotateY: 0, scale: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
  exit: (d) => ({ opacity: 0, x: d * -120, rotateY: d * 28, scale: 0.9, transition: { duration: 0.35 } }),
};

export default function WorkFallback({ project, dir = 1 }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || window.matchMedia("(pointer: coarse)").matches) return undefined;
    const onMove = (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.setProperty("--ry", `${x * 16}deg`);
      el.style.setProperty("--rx", `${-y * 10}deg`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  return (
    <div className="wf" ref={ref} style={{ "--accent": project.accent }}>
      <div className="wf__stage">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={project.id}
            className="wf__device"
            custom={dir}
            variants={reduced ? undefined : variants}
            initial={reduced ? false : "enter"}
            animate={reduced ? undefined : "center"}
            exit={reduced ? undefined : "exit"}
          >
            <div className="wf__bar">
              <i />
              <i />
              <i />
              <b />
            </div>
            <Preview project={project} />
          </motion.div>
        </AnimatePresence>
        <span className="wf__shadow" />
      </div>
    </div>
  );
}