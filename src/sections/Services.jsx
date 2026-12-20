import { Component, lazy, Suspense, useCallback, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import ServiceCard3D from "../components/ServiceCard3D";
import useSceneLifecycle, { useOffscreenFlag } from "../hooks/useSceneLifecycle";
import {
  WebsiteVisual,
  LandingVisual,
  RedesignVisual,
} from "../components/ServiceVisuals";
import "./Services.css";

const ServicesScene = lazy(() => import("../components/ServicesScene"));

/* ===== EDIT HERE ===== */
const SERVICES = [
  {
    num: "01",
    title: "Business Websites",
    text: "Professional, responsive websites designed to give your business a strong online presence and build customer trust.",
    tone: "a",
    Visual: WebsiteVisual,
  },
  {
    num: "02",
    title: "Landing Pages",
    text: "High-converting landing pages designed to showcase your offer, communicate value and encourage customers to take action.",
    tone: "b",
    Visual: LandingVisual,
  },
  {
    num: "03",
    title: "Website Redesigns",
    text: "Transform your outdated website into a modern, attractive and user-friendly digital experience.",
    tone: "c",
    Visual: RedesignVisual,
  },
];
/* ===================== */

const EASE = [0.22, 1, 0.36, 1];
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.05 } },
};
const rise = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } },
};
const cardIn = {
  hidden: { opacity: 0, y: 70 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } },
};

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/* If the 3D background ever crashes, simply show nothing extra */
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

function Cube({ className }) {
  return (
    <span className={`sv__cube ${className}`} aria-hidden="true">
      <span className="sv__cube-in">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
    </span>
  );
}

/* The 3D layer lives in its own component. When it scrolls in or out of view
   only this small component updates, not the whole Services section. */
function SceneHost({ sectionRef }) {
  const { mount, active } = useSceneLifecycle(sectionRef);
  if (!mount) return null;
  return (
    <div className="sv__canvas" aria-hidden="true">
      <SceneBoundary>
        <Suspense fallback={null}>
          <ServicesScene active={active} />
        </Suspense>
      </SceneBoundary>
    </div>
  );
}

/* Background glows and decorations. Plain version, used on phones and with reduced motion. */
function BackLayers({ y1, y2, y3 }) {
  const at = (y) => (y ? { y } : undefined);
  return (
    <div className="sv__bg" aria-hidden="true">
      <motion.span className="sv__blob sv__blob--a" style={at(y1)} />
      <motion.span className="sv__blob sv__blob--b" style={at(y2)} />
      <span className="sv__floor" />
      <motion.span className="sv__deco sv__deco--ring" style={at(y3)} />
      <motion.span className="sv__deco sv__deco--cube1" style={at(y2)}>
        <Cube className="" />
      </motion.span>
      <motion.span className="sv__deco sv__deco--cube2" style={at(y1)}>
        <Cube className="sv__cube--sm" />
      </motion.span>
    </div>
  );
}

/* Same layers, drifting as you scroll (desktop only, so phones skip the scroll tracking) */
function ParallaxBackLayers({ sectionRef }) {
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const y1 = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-80, 80]);
  const y3 = useTransform(scrollYProgress, [0, 1], [60, -140]);
  return <BackLayers y1={y1} y2={y2} y3={y3} />;
}

export default function Services() {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);
  const [webgl] = useState(hasWebGL);
  const [coarse] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  useOffscreenFlag(sectionRef); /* pauses CSS animations while off screen */

  const toContact = useCallback(
    (e) => {
      e.preventDefault();
      scrollToId(["contact", "contact-us"], reduced);
    },
    [reduced]
  );

  const initial = reduced ? "show" : "hidden";

  return (
    <section className="sv" id="services" ref={sectionRef}>
      {/* Background */}
      {reduced || coarse ? <BackLayers /> : <ParallaxBackLayers sectionRef={sectionRef} />}

      {webgl && !reduced && <SceneHost sectionRef={sectionRef} />}

      <div className="sv__inner">
        {/* Heading */}
        <motion.div
          className="sv__head"
          variants={container}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.p className="sv__kicker" variants={rise}>
            <span className="sv__line" />
            <span className="sv__kicker-text">WHAT WE DO</span>
            <span className="sv__line sv__line--r" />
          </motion.p>

          <motion.h2 className="sv__title" variants={rise}>
            Digital solutions built for{" "}
            <span className="sv__accent">your business.</span>
          </motion.h2>

          <motion.p className="sv__lead" variants={rise}>
            We create modern digital experiences that help businesses
            establish their online presence, connect with customers and grow.
          </motion.p>
        </motion.div>

        {/* Cards */}
        <motion.div
          className="sv__grid"
          variants={container}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {SERVICES.map(({ num, title, text, tone, Visual }, i) => (
            <motion.div key={num} className="sv__item" variants={cardIn}>
              <ServiceCard3D
                num={num}
                title={title}
                text={text}
                tone={tone}
                delay={i * -2}
                onEnquire={toContact}
              >
                <Visual />
              </ServiceCard3D>
            </motion.div>
          ))}
        </motion.div>

        {/* Call to action */}
        <motion.div
          className="sv__cta"
          variants={rise}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
        >
          <p>Have a project in mind?</p>
          <a href="#contact" className="sv__btn" onClick={toContact}>
            <span>Discuss a Project</span>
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
        </motion.div>
      </div>

      <div className="sv__bridge" aria-hidden="true" />
    </section>
  );
}