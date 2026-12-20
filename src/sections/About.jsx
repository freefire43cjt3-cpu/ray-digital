import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import TiltCard from "../components/TiltCard";
import useSceneLifecycle, { useOffscreenFlag } from "../hooks/useSceneLifecycle";
import "./About.css";

const AboutScene = lazy(() => import("../components/AboutScene"));

/* ===== EDIT HERE ===== */
/* Put your photo at: public/images/raymond.png */
const PORTRAIT = `${process.env.PUBLIC_URL}/images/mog.png`;
const NAME = "Raymond";

const CARDS = [
  {
    title: "What RAY DIGITAL does",
    text: "We design and build business websites, landing pages and website redesigns, giving businesses a professional presence online.",
    icon: (
      <>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
      </>
    ),
  },
  {
    title: "My approach",
    text: "I start by understanding your business and what you want your website to do, then design a clear, modern layout and build it with care, section by section.",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M15.5 8.5l-2 5-5 2 2-5z" />
      </>
    ),
  },
  {
    title: "My commitment",
    text: "Every website I build is modern, responsive and easy to use, so visitors on any device can find what they need and get in touch.",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12.5l2.7 2.7L16 9.8" />
      </>
    ),
  },
];

const VALUES = ["Modern", "Responsive", "User-friendly"];
const PANELS = ["Business Websites", "Landing Pages", "Website Redesigns"];
/* ===================== */

const EASE = [0.22, 1, 0.36, 1];
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.1 } },
};
const rise = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/* If the 3D layer ever crashes, simply show nothing extra */
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function scrollToId(ids, reduced) {
  const el = ids.map((id) => document.getElementById(id)).find(Boolean);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}

/* The 3D layer lives in its own component. When it scrolls in or out of view
   only this small component updates, not the whole About section. */
function SceneHost({ sectionRef }) {
  const { mount, active } = useSceneLifecycle(sectionRef);
  if (!mount) return null;
  return (
    <div className="ab__canvas">
      <SceneBoundary>
        <Suspense fallback={null}>
          <AboutScene active={active} />
        </Suspense>
      </SceneBoundary>
    </div>
  );
}

/* Background glows. Plain version, used on phones and with reduced motion. */
function GlowLayers({ y1, y2 }) {
  return (
    <div className="ab__bg" aria-hidden="true">
      <motion.span className="ab__blob ab__blob--a" style={y1 ? { y: y1 } : undefined} />
      <motion.span className="ab__blob ab__blob--b" style={y2 ? { y: y2 } : undefined} />
      <span className="ab__dots" />
    </div>
  );
}

/* Same glows, drifting as you scroll (desktop only, so phones skip the scroll tracking) */
function ParallaxGlows({ sectionRef }) {
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const y1 = useTransform(scrollYProgress, [0, 1], [90, -90]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-70, 70]);
  return <GlowLayers y1={y1} y2={y2} />;
}

export default function About() {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);
  const visualRef = useRef(null);
  const [webgl] = useState(hasWebGL);
  const [coarse] = useState(
    () => window.matchMedia("(pointer: coarse)").matches
  );
  const [photoOk, setPhotoOk] = useState(true);
  useOffscreenFlag(sectionRef); /* pauses CSS animations while off screen */

  /* Mouse parallax: sets --mx / --my (-1 to 1) on the portrait area */
  useEffect(() => {
    const section = sectionRef.current;
    const visual = visualRef.current;
    if (!section || !visual || reduced || coarse) return undefined;
    let raf = 0;
    let nx = 0;
    let ny = 0;
    const apply = () => {
      visual.style.setProperty("--mx", nx.toFixed(3));
      visual.style.setProperty("--my", ny.toFixed(3));
      raf = 0;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onMove = (e) => {
      const r = section.getBoundingClientRect();
      nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      queue();
    };
    const onLeave = () => {
      nx = 0;
      ny = 0;
      queue();
    };
    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced, coarse]);

  const go = (e, ids) => {
    e.preventDefault();
    scrollToId(ids, reduced);
  };

  const initial = reduced ? "show" : "hidden";

  return (
    <section className="ab" id="about" ref={sectionRef}>
      {reduced || coarse ? <GlowLayers /> : <ParallaxGlows sectionRef={sectionRef} />}

      <div className="ab__inner">
        {/* ===== Portrait + 3D ===== */}
        <motion.div
          className={`ab__visual ${coarse ? "ab__visual--auto" : ""}`}
          ref={visualRef}
          initial={reduced ? false : { opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: EASE }}
        >
          {webgl && !reduced && <SceneHost sectionRef={sectionRef} />}

          <div className="ab__stage">
            {/* Orbital rings (pure CSS 3D) */}
            <span className="ab__ring ab__ring--1" aria-hidden="true">
              <span className="ab__orbit">
                <span className="ab__sat" />
              </span>
            </span>
            <span className="ab__ring ab__ring--2" aria-hidden="true">
              <span className="ab__orbit">
                <span className="ab__sat" />
              </span>
            </span>
            <span className="ab__ring ab__ring--3" aria-hidden="true">
              <span className="ab__orbit">
                <span className="ab__sat" />
              </span>
            </span>

            {/* Portrait */}
            <div className="ab__portrait">
              <span className="ab__glow" aria-hidden="true" />
              <span className="ab__glass" aria-hidden="true" />
              <div className="ab__frame">
                <div className="ab__photo">
                  {photoOk ? (
                    <img
                      src={PORTRAIT}
                      alt={`Portrait of ${NAME}`}
                      loading="lazy"
                      decoding="async"
                      onError={() => setPhotoOk(false)}
                      draggable="false"
                    />
                  ) : (
                    <div className="ab__ph">
                      <svg viewBox="0 0 64 64" aria-hidden="true">
                        <defs>
                          <linearGradient id="abPh" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#1ac1fd" />
                            <stop offset="0.5" stopColor="#1b5efc" />
                            <stop offset="1" stopColor="#9639fc" />
                          </linearGradient>
                        </defs>
                        <circle cx="32" cy="23" r="10" />
                        <path d="M10 56c2-12 11-18 22-18s20 6 22 18" />
                      </svg>
                      <strong>Your photo here</strong>
                      <code>public/images/mog.png</code>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Floating glass panels */}
            {PANELS.map((label, i) => (
              <span key={label} className={`ab__chip ab__chip--${i + 1}`}>
                <i />
                {label}
              </span>
            ))}
          </div>
        </motion.div>

        {/* ===== Text ===== */}
        <motion.div
          className="ab__copy"
          variants={container}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.p className="ab__chip-label" variants={rise}>
            <span className="ab__dot" />
            About RAY DIGITAL
          </motion.p>

          <motion.h2 className="ab__title" variants={rise}>
            Modern websites, built around{" "}
            <span className="ab__accent">your business.</span>
          </motion.h2>

          <motion.p className="ab__lead" variants={rise}>
            I’m {NAME}, the web developer behind RAY DIGITAL. RAY DIGITAL is a
            web development brand focused on building modern websites for
            businesses that want a professional, credible presence online.
          </motion.p>

          <div className="ab__cards">
            {CARDS.map((c) => (
              <motion.div key={c.title} variants={rise}>
                <TiltCard className="ab__card">
                  <span className="ab__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">{c.icon}</svg>
                  </span>
                  <div>
                    <h3>{c.title}</h3>
                    <p>{c.text}</p>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>

          <motion.ul className="ab__values" variants={rise} aria-label="Principles">
            {VALUES.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </motion.ul>

          <motion.div className="ab__ctas" variants={rise}>
            <a
              href="#services"
              className="ab__btn ab__btn--primary"
              onClick={(e) => go(e, ["services"])}
            >
              <span>See Our Services</span>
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
              className="ab__btn ab__btn--ghost"
              onClick={(e) => go(e, ["contact", "contact-us"])}
            >
              <span>Let’s Talk</span>
            </a>
          </motion.div>
        </motion.div>
      </div>

      {/* Transition into the next section */}
      <div className="ab__bridge" aria-hidden="true" />
    </section>
  );
}