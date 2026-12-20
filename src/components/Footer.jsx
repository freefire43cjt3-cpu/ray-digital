import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import logo from "../assets/ray-log.png";
import "./Footer.css";

/* ============================================================
   EDIT HERE: everything shown in the footer
   ============================================================ */
const BRAND = {
  name: "RAY DIGITAL",
  tagline: "Your Business, Online.",
  description: "Modern websites built to help businesses establish a strong digital presence.",
};

/* Availability: set open to false to show the "booked" message instead */
const AVAILABILITY = {
  open: true,
  openText: "Available for new projects",
  closedText: "Currently fully booked",
};

/* ids = the section ids on your page. The first one found is used. */
const NAV = [
  { label: "Home", ids: ["home", "hero"] },
  { label: "About", ids: ["about"] },
  { label: "Services", ids: ["services"] },
  { label: "Work", ids: ["work", "projects"] },
  { label: "Pricing", ids: ["pricing"] },
  { label: "Contact", ids: ["contact", "contact-us"] },
];

/* Each service links to the Services section */
const SERVICES = ["Business Websites", "Landing Pages", "Website Redesigns"];

const EMAIL = "charlessamuelraymond@gmail.com";
const WHATSAPP_DISPLAY = "+234 813 636 2066";

const SOCIALS = [
  { id: "whatsapp", label: "WhatsApp", url: "https://wa.me/2348136362066" },
  { id: "x", label: "X", url: "https://x.com/rayghog?s=11" },
  { id: "github", label: "GitHub", url: "https://github.com/freefire43cjt3-cpu" },
  { id: "tiktok", label: "TikTok", url: "https://www.tiktok.com/@ray_tech2" },
  { id: "email", label: "Email", url: `mailto:${EMAIL}` },
];
/* ============================================================ */

const EASE = [0.22, 1, 0.36, 1];
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};
const rise = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

function Icon({ name }) {
  const common = { viewBox: "0 0 24 24", width: 20, height: 20, "aria-hidden": "true" };
  switch (name) {
    case "whatsapp":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.2A8.5 8.5 0 1 1 20 11.5z" />
          <path d="M9.2 8.6c.2 2.4 3.6 5.8 6 6l1.2-1.2-1.9-1-.9.7c-.8-.4-1.9-1.4-2.3-2.3l.7-.9-1-1.9z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "x":
      return (
        <svg {...common} fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "github":
      return (
        <svg {...common} fill="currentColor">
          <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg {...common} fill="currentColor">
          <path d="M16.5 3c.3 2.2 1.7 3.8 4 4v3.1c-1.5 0-2.9-.4-4-1.2v6.2a5.6 5.6 0 1 1-5.6-5.6c.3 0 .6 0 .9.1v3.2a2.5 2.5 0 1 0 1.6 2.3V3h3.1z" />
        </svg>
      );
    case "email":
      return (
        <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="M3.5 7.5l8.5 6 8.5-6" />
        </svg>
      );
    default:
      return null;
  }
}

function Arrow({ up }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d={up ? "M12 19V5M6 11l6-6 6 6" : "M5 12h14M13 6l6 6-6 6"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Footer() {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const year = new Date().getFullYear();
  const behavior = reduced ? "auto" : "smooth";

  /* Pause the footer's light animations while it is off screen */
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      el.dataset.offscreen = entry.isIntersecting ? "false" : "true";
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Smooth scroll to a section (same offset as the Navbar). Home goes to the top. */
  const goTo = (e, ids) => {
    e.preventDefault();
    if (ids[0] === "home") {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const el = ids.map((id) => document.getElementById(id)).find(Boolean);
    if (!el) {
      window.location.hash = ids[0];
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY - 84;
    window.scrollTo({ top, behavior });
  };

  const toTop = () => window.scrollTo({ top: 0, behavior });
  const initial = reduced ? "show" : "hidden";

  return (
    <footer className="ft" ref={ref}>
      <div className="ft__light" aria-hidden="true">
        <span className="ft__beam" />
        <span className="ft__orb ft__orb--a" />
        <span className="ft__orb ft__orb--b" />
      </div>

      <motion.div
        className="ft__inner"
        variants={container}
        initial={initial}
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
      >
        {/* ===== Call to action slab ===== */}
        <motion.div className="ft-cta" variants={rise}>
          <span className="ft-cta__edge" aria-hidden="true" />
          <div className="ft-cta__text">
            <h2>Ready to put your business online?</h2>
            <p>Tell us about your project and let’s build something remarkable.</p>
          </div>
          <a href="#contact" className="ft-btn" onClick={(e) => goTo(e, ["contact", "contact-us"])}>
            <span>Let’s Talk</span>
            <Arrow />
          </a>
        </motion.div>

        {/* ===== Main footer ===== */}
        <div className="ft-grid">
          <motion.div className="ft-brand" variants={rise}>
            <a href="#home" className="ft-logo" onClick={(e) => goTo(e, ["home", "hero"])} aria-label={`${BRAND.name}, back to top`}>
              <img src={logo} alt="" width="53" height="44" loading="lazy" decoding="async" draggable="false" />
              <span>{BRAND.name}</span>
            </a>
            <p className="ft-tagline">{BRAND.tagline}</p>
            <p className="ft-desc">{BRAND.description}</p>
            <p className={`ft-status ${AVAILABILITY.open ? "is-open" : "is-closed"}`}>
              <span className="ft-status__dot" aria-hidden="true" />
              {AVAILABILITY.open ? AVAILABILITY.openText : AVAILABILITY.closedText}
            </p>
          </motion.div>

          <motion.nav className="ft-col" aria-label="Footer navigation" variants={rise}>
            <h3>Navigation</h3>
            <ul>
              {NAV.map((l) => (
                <li key={l.label}>
                  <a href={`#${l.ids[0]}`} className="ft-link" onClick={(e) => goTo(e, l.ids)}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>

          <motion.nav className="ft-col" aria-label="Services" variants={rise}>
            <h3>Services</h3>
            <ul>
              {SERVICES.map((s) => (
                <li key={s}>
                  <a href="#services" className="ft-link" onClick={(e) => goTo(e, ["services"])}>
                    {s}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>

          <motion.div className="ft-col ft-connect" variants={rise}>
            <h3>Connect</h3>
            <ul className="ft-social">
              {SOCIALS.map((s) => {
                const external = s.url.startsWith("http");
                return (
                  <li key={s.id}>
                    <a
                      href={s.url}
                      className="ft-icon"
                      aria-label={s.label}
                      title={s.label}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      <Icon name={s.id} />
                    </a>
                  </li>
                );
              })}
            </ul>
            <a href={`mailto:${EMAIL}`} className="ft-contact">{EMAIL}</a>
            <a href={SOCIALS[0].url} className="ft-contact" target="_blank" rel="noopener noreferrer">
              {WHATSAPP_DISPLAY}
            </a>
          </motion.div>
        </div>

        {/* ===== Bottom bar ===== */}
        <motion.div className="ft-bottom" variants={rise}>
          <p>
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <p className="ft-bottom__tag">{BRAND.tagline}</p>
          <button type="button" className="ft-top" onClick={toTop} aria-label="Back to top">
            <span>Back to top</span>
            <span className="ft-top__icon"><Arrow up /></span>
          </button>
        </motion.div>
      </motion.div>

      <div className="ft__watermark" aria-hidden="true">{BRAND.name}</div>
    </footer>
  );
}