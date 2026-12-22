import { useCallback, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import faqConfig from "../../data/faqConfig";
import { useOffscreenFlag } from "../../hooks/useSceneLifecycle";
import "./FAQ.css";

const EASE = [0.22, 1, 0.36, 1];
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const rise = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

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

export default function FAQ() {
  const reduced = Boolean(useReducedMotion());
  const sectionRef = useRef(null);
  const buttons = useRef([]);
  const { section, items, help, defaultOpen } = faqConfig;
  const [open, setOpen] = useState(defaultOpen);
  useOffscreenFlag(sectionRef); /* pauses the CSS animations while off screen */

  const toggle = useCallback((i) => setOpen((cur) => (cur === i ? null : i)), []);

  /* Keyboard: arrow keys, Home and End move between the questions */
  const onKeyDown = useCallback(
    (e, i) => {
      const last = items.length - 1;
      let next = null;
      if (e.key === "ArrowDown") next = i === last ? 0 : i + 1;
      else if (e.key === "ArrowUp") next = i === 0 ? last : i - 1;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = last;
      if (next === null) return;
      e.preventDefault();
      if (buttons.current[next]) buttons.current[next].focus();
    },
    [items.length]
  );

  /* Lets search engines understand the questions (matches the visible text) */
  const jsonLd = useMemo(
    () =>
      JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((it) => ({
          "@type": "Question",
          name: it.q,
          acceptedAnswer: { "@type": "Answer", text: it.a },
        })),
      }).replace(/</g, "\\u003c"),
    [items]
  );

  const waLink = `${help.whatsappUrl}?text=${encodeURIComponent(help.whatsappMessage)}`;
  const initial = reduced ? "show" : "hidden";

  return (
    <section className="faq" id="faq" ref={sectionRef} aria-labelledby="faq-title">
      <div className="faq__bg" aria-hidden="true">
        <span className="faq__glow faq__glow--a" />
        <span className="faq__glow faq__glow--b" />
        <span className="faq__dots" />
      </div>

      <div className="faq__inner">
        {/* ===== Intro ===== */}
        <motion.div
          className="faq__intro"
          variants={container}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.p className="faq__kicker" variants={rise}>
            <span className="faq__line" />
            <span className="faq__kicker-text">{section.kicker}</span>
          </motion.p>
          <motion.h2 className="faq__title" id="faq-title" variants={rise}>
            {section.title} <span className="faq__accent">{section.accent}</span>
          </motion.h2>
          <motion.p className="faq__lead" variants={rise}>{section.lead}</motion.p>

          <motion.div className="faq-help" variants={rise}>
            <span className="faq-help__edge" aria-hidden="true" />
            <div className="faq-help__art" aria-hidden="true">
              <span className="faq-help__ring" />
              <span className="faq-cube"><i /><i /><i /><i /><i /><i /></span>
            </div>
            <div className="faq-help__body">
              <h3>{help.title}</h3>
              <p>{help.text}</p>
              <div className="faq-help__actions">
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="faq-btn faq-btn--primary">
                  <span>{help.whatsappLabel}</span>
                </a>
                <a href="#contact" className="faq-btn faq-btn--ghost" onClick={(e) => scrollToContact(e, reduced)}>
                  <span>{help.contactLabel}</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* ===== Accordion ===== */}
        <motion.div
          className="faq__list"
          variants={container}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <motion.div key={item.q} className={`faq-item ${isOpen ? "is-open" : ""}`} variants={rise}>
                <span className="faq-item__edge" aria-hidden="true" />
                <h3 className="faq-q">
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    ref={(el) => {
                      buttons.current[i] = el;
                    }}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => toggle(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                  >
                    <span className="faq-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <span className="faq-text">{item.q}</span>
                    <span className="faq-icon" aria-hidden="true"><i /><i /></span>
                  </button>
                </h3>
                <div className="faq-a" id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                  <div className="faq-a__inner">
                    <p>{item.a}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="faq__bridge" aria-hidden="true" />
    </section>
  );
}