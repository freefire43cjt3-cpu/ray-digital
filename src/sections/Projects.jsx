import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import projects from "../data/projects";
import WorkFallback from "../components/work/WorkFallback";
import useSceneLifecycle, { useOffscreenFlag } from "../hooks/useSceneLifecycle";
import "./Projects.css";

/* The heavy 3D code only downloads when the section is close to the screen */
const WorkScene = lazy(() => import("../components/work/WorkScene"));

const EASE = [0.22, 1, 0.36, 1];
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};
const rise = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } },
};
const infoVariants = {
  enter: (d) => ({ opacity: 0, x: d * 36 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.55, ease: EASE } },
  exit: (d) => ({ opacity: 0, x: d * -36, transition: { duration: 0.25 } }),
};

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/* If the 3D scene ever crashes, show the simple CSS version instead */
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Arrow({ dir = "right" }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d={dir === "right" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* The 3D scene lives in its own component. When the section scrolls in or out
   of view only this updates, not the whole Projects section. It also tracks
   the scroll position for the gentle 3D tilt, but only while the scene is on
   screen and only on desktop (phones skip the scroll listener). */
function SceneHost({ sectionRef, index, reduced, mobile, progress, hover, fallback }) {
  const { mount, active } = useSceneLifecycle(sectionRef);

  useEffect(() => {
    const el = sectionRef.current;
    if (!active || mobile || reduced || !el) return undefined;
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      progress.current = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [active, mobile, reduced, sectionRef, progress]);

  if (!mount) return null;
  return (
    <SceneBoundary fallback={fallback}>
      <Suspense fallback={<span className="pj__loader" aria-label="Loading 3D preview" />}>
        <WorkScene
          projects={projects}
          index={index}
          active={active}
          reduced={reduced}
          mobile={mobile}
          progress={progress}
          hover={hover}
        />
      </Suspense>
    </SceneBoundary>
  );
}

export default function Projects() {
  const reduced = useReducedMotion();
  const total = projects.length;
  const sectionRef = useRef(null);
  const progress = useRef(0);
  const hover = useRef(false);
  const swipe = useRef(null);

  const [view, setView] = useState({ index: 0, dir: 1 });
  const [webgl] = useState(hasWebGL);
  const [mobile] = useState(
    () => window.matchMedia("(max-width: 768px), (pointer: coarse)").matches
  );
  useOffscreenFlag(sectionRef); /* pauses CSS animations while off screen */

  const project = projects[view.index];

  const step = useCallback(
    (d) =>
      setView((v) => ({ index: (v.index + d + total) % total, dir: d })),
    [total]
  );
  const goTo = useCallback(
    (i) =>
      setView((v) => (i === v.index ? v : { index: i, dir: i > v.index ? 1 : -1 })),
    []
  );

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };
  const onPointerDown = (e) => {
    swipe.current = e.clientX;
  };
  const onPointerUp = (e) => {
    if (swipe.current == null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
  };

  const initial = reduced ? "show" : "hidden";
  const num = String(view.index + 1).padStart(2, "0");
  const totalLabel = String(total).padStart(2, "0");
  const fallback = <WorkFallback project={project} dir={view.dir} />;

  return (
    <section className="pj" id="work" ref={sectionRef}>
      <div className="pj__bg" aria-hidden="true">
        <span className="pj__blob pj__blob--a" />
        <span className="pj__blob pj__blob--b" />
        <span className="pj__rays" />
      </div>

      <div className="pj__inner">
        {/* ===== Heading ===== */}
        <motion.div
          className="pj__head"
          variants={container}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.p className="pj__kicker" variants={rise}>
            <span className="pj__line" />
            <span className="pj__kicker-text">SELECTED WORK</span>
            <span className="pj__line pj__line--r" />
          </motion.p>
          <motion.h2 className="pj__title" variants={rise}>
            Websites built to make an{" "}
            <span className="pj__accent">impression.</span>
          </motion.h2>
          <motion.p className="pj__lead" variants={rise}>
            A closer look at recent projects, each designed around the
            business behind it.
          </motion.p>
        </motion.div>

        {/* ===== Stage + info ===== */}
        <motion.div
          className="pj__layout"
          initial={reduced ? false : { opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: EASE }}
        >
          <div
            className="pj__stage"
            tabIndex={0}
            role="group"
            aria-roledescription="carousel"
            aria-label="Project showcase. Use the left and right arrow keys to change project."
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerEnter={() => {
              hover.current = true;
            }}
            onPointerLeave={() => {
              hover.current = false;
              swipe.current = null;
            }}
          >
            {projects.map((p, i) => (
              <motion.span
                key={p.id}
                className="pj__glow"
                aria-hidden="true"
                style={{
                  background: `radial-gradient(ellipse 55% 50% at 50% 66%, ${p.accent}55, transparent 70%)`,
                }}
                animate={{ opacity: i === view.index ? 1 : 0 }}
                transition={{ duration: reduced ? 0 : 0.8 }}
              />
            ))}
            <span className="pj__corner pj__corner--tl" aria-hidden="true" />
            <span className="pj__corner pj__corner--br" aria-hidden="true" />

            <div className="pj__canvas">
              {webgl ? (
                <SceneHost
                  sectionRef={sectionRef}
                  index={view.index}
                  reduced={Boolean(reduced)}
                  mobile={mobile}
                  progress={progress}
                  hover={hover}
                  fallback={fallback}
                />
              ) : (
                fallback
              )}
            </div>

            {!project.image && <span className="pj__tag">Illustrative preview</span>}

            <div className="pj__controls">
              <button type="button" className="pj__round" onClick={() => step(-1)} aria-label="Previous project">
                <Arrow dir="left" />
              </button>
              <span className="pj__count" aria-live="polite">
                <b>{num}</b> / {totalLabel}
              </span>
              <button type="button" className="pj__round" onClick={() => step(1)} aria-label="Next project">
                <Arrow dir="right" />
              </button>
            </div>
          </div>

          <div className="pj__info">
            <AnimatePresence mode="wait" custom={view.dir} initial={false}>
              <motion.div
                key={project.id}
                custom={view.dir}
                variants={reduced ? undefined : infoVariants}
                initial={reduced ? false : "enter"}
                animate={reduced ? undefined : "center"}
                exit={reduced ? undefined : "exit"}
              >
                <p className="pj__num">{num}</p>
                <span className="pj__cat">{project.category}</span>
                <h3 className="pj__name">{project.title}</h3>
                <p className="pj__desc">{project.description}</p>

                {project.tech && project.tech.length > 0 && (
                  <ul className="pj__tech" aria-label="Technologies used">
                    {project.tech.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}

                <div className="pj__actions">
                  {project.liveUrl ? (
                    <a
                      className="pj__btn pj__btn--primary"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>View Project</span>
                      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                        <path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  ) : (
                    <button type="button" className="pj__btn pj__btn--primary" disabled aria-disabled="true">
                      <span>View Project</span>
                      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                        <path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  )}
                  <button type="button" className="pj__btn pj__btn--ghost" onClick={() => step(1)}>
                    <span>Next project</span>
                  </button>
                </div>
                {!project.liveUrl && <p className="pj__note">Live link coming soon.</p>}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* ===== Project selector ===== */}
        <motion.div
          className="pj__tabs"
          role="tablist"
          aria-label="Choose a project"
          variants={container}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
        >
          {projects.map((p, i) => (
            <motion.button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={i === view.index}
              className={`pj__tab ${i === view.index ? "is-active" : ""}`}
              variants={rise}
              onClick={() => goTo(i)}
            >
              <span className="pj__tab-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="pj__tab-body">
                <strong>{p.title}</strong>
                <em>{p.category}</em>
              </span>
              <span className="pj__tab-bar" />
            </motion.button>
          ))}
        </motion.div>
      </div>

      <div className="pj__bridge" aria-hidden="true" />
    </section>
  );
}