import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import pricingConfig from "../data/pricingConfig";
import useSceneLifecycle from "../hooks/useSceneLifecycle";
import "./Pricing.css";

const EASE = [0.22, 1, 0.36, 1];
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.05 } },
};
const rise = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } },
};
const cardIn = {
  hidden: { opacity: 0, y: 70 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } },
};

/* Turns the price in pricingConfig.js into text for the card */
function readPrice(price) {
  if (price === null || price === undefined || price === "") {
    return { placeholder: true, text: "00,000" };
  }
  if (typeof price === "number") {
    return { placeholder: false, text: price.toLocaleString("en-NG") };
  }
  return { placeholder: false, text: String(price).replace(/^₦\s*/, "") };
}

/* Every call-to-action leads to the Contact section */
function scrollToContact(e, reduced) {
  e.preventDefault();
  const el = ["contact", "contact-us"].map((id) => document.getElementById(id)).find(Boolean);
  if (!el) {
    window.location.hash = "contact";
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="rgba(26,193,253,0.12)" stroke="rgba(26,193,253,0.55)" />
      <path d="M7.5 12.4l3 3 6-6.4" fill="none" stroke="#1ac1fd" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* The 3D icon: more layers = a bigger package */
function Stack({ tier }) {
  const layers = Array.from({ length: tier }, (_, n) => n);
  return (
    <div className={`pr-stack pr-stack--${tier}`}>
      {tier >= 3 && <span className="pr-orbit" />}
      {layers.map((n) => (
        <i key={n} style={{ "--i": n }} />
      ))}
    </div>
  );
}

function PackageCard({ pkg, currency, index, reduced }) {
  const ref = useRef(null);
  const canTilt =
    !reduced &&
    typeof window !== "undefined" &&
    !window.matchMedia("(pointer: coarse)").matches;
  const price = readPrice(pkg.price);

  const onMove = (e) => {
    if (!canTilt || !ref.current) return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - py) * 12).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * 14).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
  };
  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
  };

  return (
    <motion.div className={`pr-item ${pkg.highlight ? "is-featured" : ""}`} variants={cardIn}>
      <div className="pr-float" style={{ "--delay": `${index * -2}s` }}>
        <article
          ref={ref}
          className={`pr-card pr-card--${pkg.tone}`}
          aria-labelledby={`pr-${pkg.id}`}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
        >
          <span className="pr-glass" aria-hidden="true" />
          <span className="pr-edge" aria-hidden="true" />
          <span className="pr-shine" aria-hidden="true" />
          {pkg.highlight && pkg.badge && <span className="pr-badge">{pkg.badge}</span>}

          <div className="pr-stage" aria-hidden="true">
            <Stack tier={pkg.tier} />
          </div>

          <div className="pr-body">
            <h3 className="pr-name" id={`pr-${pkg.id}`}>{pkg.name}</h3>
            <p className="pr-for">{pkg.tagline}</p>

            <div className={`pr-price ${price.placeholder ? "is-placeholder" : ""}`}>
              <span className="pr-cur">{currency}</span>
              <span className="pr-amount">{price.text}</span>
            </div>
            {price.placeholder && <span className="pr-chip">Placeholder price</span>}
            {!price.placeholder && pkg.priceNote && <p className="pr-pnote">{pkg.priceNote}</p>}

            <ul className="pr-features">
              {pkg.features.map((f) => (
                <li key={f}>
                  <Check />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <a
              href="#contact"
              className={`pr-btn ${pkg.highlight ? "pr-btn--primary" : "pr-btn--ghost"}`}
              onClick={(e) => scrollToContact(e, reduced)}
            >
              <span>{pkg.cta}</span>
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </article>
        <span className="pr-ground" aria-hidden="true" />
      </div>
    </motion.div>
  );
}

export default function Pricing() {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);
  useSceneLifecycle(sectionRef, { scene: false }); /* pauses the CSS animations while off screen */
  const { section, currency, packages, custom, note } = pricingConfig;
  const initial = reduced ? "show" : "hidden";

  return (
    <section className="pr" id="pricing" ref={sectionRef}>
      <div className="pr__bg" aria-hidden="true">
        <span className="pr__beam pr__beam--a" />
        <span className="pr__beam pr__beam--b" />
        <span className="pr__spot" />
        <span className="pr__dots" />
      </div>

      <div className="pr__inner">
        <motion.div
          className="pr__head"
          variants={container}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.p className="pr__kicker" variants={rise}>
            <span className="pr__line" />
            <span className="pr__kicker-text">{section.kicker}</span>
            <span className="pr__line pr__line--r" />
          </motion.p>
          <motion.h2 className="pr__title" variants={rise}>
            {section.title} <span className="pr__accent">{section.accent}</span>
          </motion.h2>
          <motion.p className="pr__lead" variants={rise}>{section.lead}</motion.p>
        </motion.div>

        <motion.div
          className="pr__grid"
          variants={container}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {packages.map((pkg, i) => (
            <PackageCard key={pkg.id} pkg={pkg} currency={currency} index={i} reduced={Boolean(reduced)} />
          ))}
        </motion.div>

        <motion.div
          className="pr-custom"
          variants={rise}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
        >
          <span className="pr-custom__edge" aria-hidden="true" />
          <div className="pr-custom__art" aria-hidden="true">
            <span className="pr-custom__ring" />
            <span className="pr-cube">
              <i /><i /><i /><i /><i /><i />
            </span>
          </div>
          <div className="pr-custom__copy">
            <p className="pr-custom__kicker">{custom.kicker}</p>
            <h3>{custom.title}</h3>
            <p>{custom.text}</p>
          </div>
          <a
            href="#contact"
            className="pr-btn pr-btn--primary pr-custom__btn"
            onClick={(e) => scrollToContact(e, Boolean(reduced))}
          >
            <span>{custom.cta}</span>
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </motion.div>

        {note && <p className="pr__note">{note}</p>}
      </div>

      <div className="pr__bridge" aria-hidden="true" />
    </section>
  );
}