import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import HomeFallback from "../components/HomeFallback";
import "./Home.css";

const HomeScene = lazy(() => import("../components/HomeScene"));

const EASE = [0.22, 1, 0.36, 1];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const rise = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};
const slide = {
  hidden: { y: "115%" },
  show: { y: 0, transition: { duration: 0.9, ease: EASE } },
};

const SERVICES = ["Business Websites", "Landing Pages", "Website Redesigns"];

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/* If the 3D scene ever crashes, show the CSS version instead */
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <HomeFallback /> : this.props.children;
  }
}

function scrollToId(ids, reduced) {
  const el = ids.map((id) => document.getElementById(id)).find(Boolean);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}

export default function Home() {
  const reduced = useReducedMotion();
  const visualRef = useRef(null);
  const [webgl] = useState(hasWebGL);
  const [mount3D, setMount3D] = useState(false);
  const [visible, setVisible] = useState(true);

  /* Load the 3D scene shortly after first paint so the text appears instantly */
  useEffect(() => {
    if (reduced || !webgl) return undefined;
    const id = setTimeout(() => setMount3D(true), 400);
    return () => clearTimeout(id);
  }, [reduced, webgl]);

  /* Pause rendering when the hero is off-screen */
  useEffect(() => {
    const el = visualRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (e, ids) => {
    e.preventDefault();
    scrollToId(ids, reduced);
  };

  const initial = reduced ? "show" : "hidden";

  return (
    <section className="hm" id="home">
      <div className="hm__bg" aria-hidden="true">
        <span className="hm__ray" />
        <span className="hm__ray hm__ray--glow" />
        <span className="hm__floor" />
      </div>

      <div className="hm__inner">
        <motion.div
          className="hm__copy"
          variants={container}
          initial={initial}
          animate="show"
        >
          <motion.p className="hm__chip" variants={rise}>
            <span className="hm__dot" />
           DIGITAL EXPERIENCES.BUILT WITH PURPOSE
          </motion.p>

          <h1 className="hm__title">
            <span className="hm__mask">
              <motion.span className="hm__line" variants={slide}>
                Modern Websites.
              </motion.span>
            </span>
            <span className="hm__mask">
              <motion.span className="hm__line" variants={slide}>
                Powerful{" "}
                <span className="hm__accent">Digital Experiences.</span>
              </motion.span>
            </span>
          </h1>

          <motion.p className="hm__lead" variants={rise}>
            RAY DIGITAL creates modern, high-quality websites that help
            businesses build credibility, connect with customers and grow
            online.
          </motion.p>

          <motion.div className="hm__ctas" variants={rise}>
            <a
              href="#work"
              className="hm__btn hm__btn--primary"
              onClick={(e) => go(e, ["work", "projects"])}
            >
              <span>Explore Our Work</span>
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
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
            <a
              href="#contact"
              className="hm__btn hm__btn--ghost"
              onClick={(e) => go(e, ["contact", "contact-us"])}
            >
              <span>Let’s Talk</span>
            </a>
          </motion.div>

          <motion.ul className="hm__services" variants={rise} aria-label="Services">
            {SERVICES.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div
          className="hm__visual"
          ref={visualRef}
          initial={reduced ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
        >
          <div className="hm__halo" aria-hidden="true" />
          {reduced || !webgl ? (
            <HomeFallback />
          ) : (
            mount3D && (
              <SceneBoundary>
                <Suspense fallback={null}>
                  <HomeScene active={visible} />
                </Suspense>
              </SceneBoundary>
            )
          )}
        </motion.div>
      </div>

      <button
        type="button"
        className="hm__cue"
        onClick={(e) => go(e, ["about"])}
        aria-label="Scroll to the next section"
      >
        <span className="hm__mouse">
          <i />
        </span>
        Scroll
      </button>
    </section>
  );
}