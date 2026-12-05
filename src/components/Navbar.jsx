import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import rayLogo from "../assets/ray-log.png";
import "./Navbar.css";

/* EDIT HERE. "ids" = the section ids this link can scroll to.
   The first one found on the page is used. */
const LINKS = [
  { label: "Home", ids: ["home", "hero"] },
  { label: "About", ids: ["about"] },
  { label: "Services", ids: ["services"] },
  { label: "Work", ids: ["work", "projects"] },
  { label: "Pricing", ids: ["pricing"] },
  { label: "Testimonials", ids: ["testimonials", "reviews"] },
  { label: "Contact", ids: ["contact", "contact-us"] },
];

const CONTACT_IDS = ["contact", "contact-us"];
const BREAKPOINT = 1080;

const findTarget = (ids) =>
  ids.map((id) => document.getElementById(id)).find(Boolean) || null;

export default function Navbar() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(LINKS[0].label);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Highlight the section currently in view */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const hit = LINKS.find((l) => l.ids.includes(e.target.id));
            if (hit) setActive(hit.label);
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    const timer = setTimeout(() => {
      LINKS.forEach((l) => {
        const el = findTarget(l.ids);
        if (el) observer.observe(el);
      });
    }, 400);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    const onResize = () => window.innerWidth > BREAKPOINT && setOpen(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const goTo = useCallback(
    (e, ids) => {
      e.preventDefault();
      setOpen(false);
      setTimeout(() => {
        const isHome = ids[0] === "home";
        /* If the section doesn't exist yet, fall back to Contact */
        const el = findTarget(ids) || (isHome ? null : findTarget(CONTACT_IDS));
        const top = isHome || !el
          ? 0
          : el.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
      }, 80);
    },
    [reduced]
  );

  return (
    <>
      <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
        <div className="nav__bar">
          <a
            href="#home"
            className="nav__brand"
            onClick={(e) => goTo(e, ["home", "hero"])}
            aria-label="RAY DIGITAL, back to top"
          >
            <img className="nav__brand-img" src={rayLogo} alt="RAY DIGITAL" draggable="false" />
          </a>

          <nav className="nav__links" aria-label="Main navigation">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={`#${l.ids[0]}`}
                onClick={(e) => goTo(e, l.ids)}
                className={`nav__link ${active === l.label ? "is-active" : ""}`}
                aria-current={active === l.label ? "true" : undefined}
              >
                {active === l.label && (
                  <motion.span
                    layoutId="nav-pill"
                    className="nav__pill"
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 400, damping: 34 }
                    }
                  />
                )}
                <span className="nav__link-text">{l.label}</span>
              </a>
            ))}
          </nav>

          <a
            href="#contact"
            className="nav__cta"
            onClick={(e) => goTo(e, CONTACT_IDS)}
          >
            <span>Let’s Talk</span>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                d="M7 17L17 7M9 7h8v8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>

          <button
            type="button"
            className={`nav__burger ${open ? "is-open" : ""}`}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.3 }}
          >
            <nav className="menu__links" aria-label="Mobile navigation">
              {LINKS.map((l, i) => (
                <motion.a
                  key={l.label}
                  href={`#${l.ids[0]}`}
                  onClick={(e) => goTo(e, l.ids)}
                  className={`menu__link ${active === l.label ? "is-active" : ""}`}
                  initial={reduced ? false : { opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduced ? 0 : 0.08 + i * 0.05, duration: 0.45 }}
                >
                  <span className="menu__num">0{i + 1}</span>
                  {l.label}
                </motion.a>
              ))}
              <motion.a
                href="#contact"
                onClick={(e) => goTo(e, CONTACT_IDS)}
                className="nav__cta menu__cta"
                initial={reduced ? false : { opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduced ? 0 : 0.55, duration: 0.45 }}
              >
                <span>Let’s Talk</span>
              </motion.a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}