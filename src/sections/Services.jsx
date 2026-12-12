import { Component, lazy, Suspense, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import ServiceCard3D from "../components/ServiceCard3D";
import useSceneLifecycle from "../hooks/useSceneLifecycle";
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

export default function Services() {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);
  const [webgl] = useState(hasWebGL);
  /* mounts the 3D scene when near, destroys it when far, pauses it off screen */
  const { mount: mount3D, active } = useSceneLifecycle(sectionRef);

  /* Scroll parallax for glows and decorations */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const y1 = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-80, 80]);
  const y3 = useTransform(scrollYProgress, [0, 1], [60, -140]);

  const toContact = (e) => {
    e.preventDefault();
    scrollToId(["contact", "contact-us"], reduced);
  };

  const initial = reduced ? "show" : "hidden";

  return (
    <section className="sv" id="services" ref={sectionRef}>
      {/* Background */}
      <div className="sv__bg" aria-hidden="true">
        <motion.span className="sv__blob sv__blob--a" style={reduced ? undefined : { y: y1 }} />
        <motion.span className="sv__blob sv__blob--b" style={reduced ? undefined : { y: y2 }} />
        <span className="sv__floor" />
        <motion.span className="sv__deco sv__deco--ring" style={reduced ? undefined : { y: y3 }} />
        <motion.span className="sv__deco sv__deco--cube1" style={reduced ? undefined : { y: y2 }}>
          <Cube className="" />
        </motion.span>
        <motion.span className="sv__deco sv__deco--cube2" style={reduced ? undefined : { y: y1 }}>
          <Cube className="sv__cube--sm" />
        </motion.span>
      </div>

      {webgl && !reduced && mount3D && (
        <div className="sv__canvas" aria-hidden="true">
          <SceneBoundary>
            <Suspense fallback={null}>
              <ServicesScene active={active} />
            </Suspense>
          </SceneBoundary>
        </div>
      )}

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