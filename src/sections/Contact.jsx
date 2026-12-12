import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import contactConfig from "../data/contactConfig";
import "./Contact.css";

const EASE = [0.22, 1, 0.36, 1];
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};
const rise = {
  hidden: { opacity: 0, y: 34 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } },
};

const EMPTY = {
  name: "",
  email: "",
  business: "",
  projectType: "",
  budget: "",
  message: "",
  _gotcha: "", // honeypot: real visitors never see or fill this
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateField(field, value) {
  const v = value.trim();
  switch (field) {
    case "name":
      if (!v) return "Please enter your full name.";
      if (v.length < 2) return "Your name looks too short.";
      return "";
    case "email":
      if (!v) return "Please enter your email address.";
      if (!EMAIL_RE.test(v)) return "Please enter a valid email address, like name@example.com.";
      return "";
    case "projectType":
      return v ? "" : "Please choose a project type.";
    case "message":
      if (!v) return "Please tell us a little about your project.";
      if (v.length < 20) return "Please add a little more detail (at least 20 characters).";
      return "";
    default:
      return "";
  }
}

function validateAll(values) {
  const errors = {};
  ["name", "email", "projectType", "message"].forEach((f) => {
    const msg = validateField(f, values[f]);
    if (msg) errors[f] = msg;
  });
  return errors;
}

function scrollSafe(el) {
  if (el && el.scrollIntoView) el.scrollIntoView({ block: "center", behavior: "smooth" });
}

/* ---------- icons ---------- */
const Icon = {
  chat: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.3A8.4 8.4 0 1 1 21 11.5z" />
      <path d="M9 9.5c.2 2.4 2.4 4.6 5 5l1.2-1.4-1.8-.9-.8.6a4 4 0 0 1-1.7-1.7l.6-.8-.9-1.8L9.4 9z" />
    </svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M4 7.5l8 6 8-6" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ct-fill">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  arrow: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ),
  send: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" />
    </svg>
  ),
};

export default function Contact() {
  const reduced = useReducedMotion();
  const sectionRef = useRef(null);
  const successRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [sentTo, setSentTo] = useState({ name: "", email: "" });

  const cfg = contactConfig;
  const configured = Boolean(cfg.formspreeId);
  const waBase = cfg.whatsapp;
  const waHref = `${waBase}${waBase.includes("?") ? "&" : "?"}text=${encodeURIComponent(cfg.whatsappMessage)}`;

  /* Pause this section's CSS animations while it is off screen */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      el.dataset.offscreen = entry.isIntersecting ? "false" : "true";
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Move keyboard and screen-reader focus to the success message */
  useEffect(() => {
    if (status === "success" && successRef.current) successRef.current.focus();
  }, [status]);

  const setField = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) {
      const msg = validateField(field, value);
      setErrors((e) => {
        const next = { ...e };
        if (msg) next[field] = msg;
        else delete next[field];
        return next;
      });
    }
  };

  const onBlur = (field) => {
    const msg = validateField(field, values[field]);
    setErrors((e) => {
      const next = { ...e };
      if (msg) next[field] = msg;
      else delete next[field];
      return next;
    });
  };

  /* Messages the visitor can send another way if the form fails */
  const draft = () => {
    const lines = [`Name: ${values.name}`, `Email: ${values.email}`];
    if (values.business) lines.push(`Business: ${values.business}`);
    if (values.projectType) lines.push(`Project type: ${values.projectType}`);
    if (values.budget) lines.push(`Budget: ${values.budget}`);
    lines.push("", values.message);
    return lines.join("\n");
  };
  const fallbackMail = `mailto:${cfg.email}?subject=${encodeURIComponent(cfg.emailSubject)}&body=${encodeURIComponent(draft())}`;
  const fallbackWa = `${waBase}${waBase.includes("?") ? "&" : "?"}text=${encodeURIComponent(draft() || cfg.whatsappMessage)}`;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;

    const found = validateAll(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setStatus("idle");
      const target = document.getElementById(`ct-${first}`) || document.getElementById("ct-projectType-group");
      if (target) {
        target.focus();
        scrollSafe(target);
      }
      return;
    }

    /* A bot filled the hidden field: pretend it worked, send nothing */
    if (values._gotcha) {
      setSentTo({ name: values.name.trim(), email: values.email.trim() });
      setStatus("success");
      return;
    }

    if (!configured) {
      // eslint-disable-next-line no-console
      console.warn("[Contact] Add your Formspree ID to src/data/contactConfig.js (formspreeId).");
      setErrorMsg("The form is not connected yet, so your message was not sent.");
      setStatus("error");
      return;
    }

    setStatus("sending");
    setErrorMsg("");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch(`https://formspree.io/f/${cfg.formspreeId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          business: values.business.trim(),
          projectType: values.projectType,
          budget: values.budget,
          message: values.message.trim(),
          _subject: `${cfg.emailSubject}: ${values.projectType}`,
          _gotcha: values._gotcha,
        }),
        signal: controller.signal,
      });

      if (res.ok) {
        setSentTo({ name: values.name.trim(), email: values.email.trim() });
        setValues(EMPTY);
        setErrors({});
        setStatus("success");
      } else {
        let data = null;
        try {
          data = await res.json();
        } catch (err) {
          data = null;
        }
        const fieldErrors = {};
        if (data && Array.isArray(data.errors)) {
          data.errors.forEach((er) => {
            if (er.field && Object.prototype.hasOwnProperty.call(EMPTY, er.field)) {
              fieldErrors[er.field] = er.message || "Please check this field.";
            }
          });
        }
        if (Object.keys(fieldErrors).length) {
          setErrors(fieldErrors);
          setStatus("idle");
        } else {
          setErrorMsg("Something went wrong on our side, so your message was not sent.");
          setStatus("error");
        }
      }
    } catch (err) {
      setErrorMsg(
        err && err.name === "AbortError"
          ? "The request took too long, so your message may not have been sent."
          : "We could not reach the server. Please check your connection."
      );
      setStatus("error");
    } finally {
      clearTimeout(timer);
    }
  };

  const initial = reduced ? "show" : "hidden";
  const sending = status === "sending";
  const count = values.message.length;

  const fieldProps = (id, label, extra = {}) => ({
    id: `ct-${id}`,
    name: id,
    value: values[id],
    onChange: (e) => setField(id, e.target.value),
    onBlur: () => onBlur(id),
    "aria-invalid": errors[id] ? "true" : "false",
    "aria-describedby": errors[id] ? `ct-${id}-err` : extra.hintId,
    disabled: sending,
    ...extra.props,
  });

  const fieldError = (id) =>
    errors[id] ? (
      <p className="ct-err" id={`ct-${id}-err`}>
        {errors[id]}
      </p>
    ) : null;

  return (
    <section className="ct" id="contact" ref={sectionRef}>
      <div className="ct__bg" aria-hidden="true">
        <span className="ct__glow ct__glow--a" />
        <span className="ct__glow ct__glow--b" />
        <span className="ct__dots" />
      </div>

      <div className="ct__inner">
        {/* ============ Left: invitation + direct channels ============ */}
        <motion.div
          className="ct__intro"
          variants={container}
          initial={initial}
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
        >
          <motion.p className="ct__kicker" variants={rise}>
            <span className="ct__line" />
            {cfg.kicker}
          </motion.p>

          <motion.h2 className="ct__title" variants={rise}>
            {cfg.title} <span className="ct__accent">{cfg.accent}</span>
          </motion.h2>

          <motion.p className="ct__lead" variants={rise}>
            {cfg.lead}
          </motion.p>

          <motion.a
            className="ct-wa"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            variants={rise}
          >
            <span className="ct-wa__icon" aria-hidden="true">
              <span className="ct-wa__ring" />
              <span className="ct-wa__ring ct-wa__ring--2" />
              {Icon.chat}
            </span>
            <span className="ct-wa__text">
              <strong>Chat on WhatsApp</strong>
              <em>Message us directly</em>
            </span>
            <span className="ct-wa__go" aria-hidden="true">{Icon.arrow}</span>
          </motion.a>

          <motion.ul className="ct-links" variants={rise}>
            <li>
              <a className="ct-link" href={`mailto:${cfg.email}`}>
                <span className="ct-link__icon" aria-hidden="true">{Icon.mail}</span>
                <span className="ct-link__text">
                  <em>Email</em>
                  <strong>{cfg.email}</strong>
                </span>
              </a>
            </li>
            <li>
              <a className="ct-link" href={cfg.x} target="_blank" rel="noopener noreferrer">
                <span className="ct-link__icon" aria-hidden="true">{Icon.x}</span>
                <span className="ct-link__text">
                  <em>X (Twitter)</em>
                  <strong>{cfg.xHandle}</strong>
                </span>
              </a>
            </li>
          </motion.ul>
        </motion.div>

        {/* ============ Right: the form ============ */}
        <motion.div
          className="ct-stage"
          initial={reduced ? false : { opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: EASE }}
        >
          <div className="ct-panel">
            <span className="ct-layer ct-layer--2" aria-hidden="true" />
            <span className="ct-layer ct-layer--1" aria-hidden="true" />
            <span className="ct-glass" aria-hidden="true" />

            <div className="ct-body">
              {status === "success" ? (
                <div className="ct-success" role="status">
                  <span className="ct-success__badge" aria-hidden="true">
                    <svg viewBox="0 0 52 52">
                      <circle cx="26" cy="26" r="23" />
                      <path d="M15 27l8 8 14-16" />
                    </svg>
                  </span>
                  <h3 tabIndex={-1} ref={successRef}>
                    Thank you{sentTo.name ? `, ${sentTo.name.split(" ")[0]}` : ""}.
                  </h3>
                  <p>
                    Your message has been sent. We will reply
                    {sentTo.email ? <> to <strong>{sentTo.email}</strong></> : null} as soon as we can.
                  </p>
                  <div className="ct-success__actions">
                    <button type="button" className="ct-btn ct-btn--ghost" onClick={() => setStatus("idle")}>
                      <span>Send another message</span>
                    </button>
                    <a className="ct-btn ct-btn--primary" href={waHref} target="_blank" rel="noopener noreferrer">
                      <span>Chat on WhatsApp</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate aria-busy={sending}>
                  <h3 className="ct-form__title">Start your project</h3>
                  <p className="ct-form__sub">
                    Fields marked <span className="ct-req" aria-hidden="true">*</span>
                    <span className="ct-sr"> with an asterisk</span> are required.
                  </p>

                  <div className="ct-row">
                    <div className="ct-field">
                      <label htmlFor="ct-name">Full name <span className="ct-req" aria-hidden="true">*</span></label>
                      <input
                        type="text"
                        className="ct-input"
                        autoComplete="name"
                        required
                        aria-required="true"
                        {...fieldProps("name")}
                      />
                      {fieldError("name")}
                    </div>
                    <div className="ct-field">
                      <label htmlFor="ct-email">Email address <span className="ct-req" aria-hidden="true">*</span></label>
                      <input
                        type="email"
                        className="ct-input"
                        autoComplete="email"
                        inputMode="email"
                        required
                        aria-required="true"
                        {...fieldProps("email")}
                      />
                      {fieldError("email")}
                    </div>
                  </div>

                  <div className="ct-row">
                    <div className="ct-field">
                      <label htmlFor="ct-business">Business name <span className="ct-opt">(optional)</span></label>
                      <input
                        type="text"
                        className="ct-input"
                        autoComplete="organization"
                        {...fieldProps("business")}
                      />
                    </div>
                    <div className="ct-field">
                      <label htmlFor="ct-budget">Budget range <span className="ct-opt">(optional)</span></label>
                      <select className="ct-input ct-select" {...fieldProps("budget")}>
                        <option value="">Select a range</option>
                        {cfg.budgets.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <fieldset
                    className="ct-types"
                    id="ct-projectType-group"
                    tabIndex={-1}
                    aria-describedby={errors.projectType ? "ct-projectType-err" : undefined}
                  >
                    <legend>Project type <span className="ct-req" aria-hidden="true">*</span></legend>
                    <div className="ct-chips">
                      {cfg.projectTypes.map((t, i) => (
                        <label className="ct-chip" key={t}>
                          <input
                            type="radio"
                            name="projectType"
                            id={i === 0 ? "ct-projectType" : undefined}
                            value={t}
                            checked={values.projectType === t}
                            onChange={() => setField("projectType", t)}
                            disabled={sending}
                            required
                            aria-required="true"
                          />
                          <span>{t}</span>
                        </label>
                      ))}
                    </div>
                    {fieldError("projectType")}
                  </fieldset>

                  <div className="ct-field">
                    <label htmlFor="ct-message">Project details <span className="ct-req" aria-hidden="true">*</span></label>
                    <textarea
                      className="ct-input ct-textarea"
                      rows={5}
                      maxLength={2000}
                      placeholder="What do you need, and what would success look like?"
                      required
                      aria-required="true"
                      {...fieldProps("message", "", { hintId: "ct-message-hint" })}
                    />
                    <div className="ct-meta">
                      {fieldError("message")}
                      <span className="ct-count" id="ct-message-hint">{count}/2000</span>
                    </div>
                  </div>

                  {/* Honeypot: hidden from people, bots fill it in */}
                  <div className="ct-hp" aria-hidden="true">
                    <label htmlFor="ct-gotcha">Leave this field empty</label>
                    <input
                      type="text"
                      id="ct-gotcha"
                      name="_gotcha"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values._gotcha}
                      onChange={(e) => setField("_gotcha", e.target.value)}
                    />
                  </div>

                  {status === "error" && (
                    <div className="ct-alert" role="alert">
                      <strong>Message not sent.</strong>
                      <p>{errorMsg}</p>
                      <p className="ct-alert__alt">
                        You can send the same message another way:{" "}
                        <a href={fallbackMail}>email us</a> or{" "}
                        <a href={fallbackWa} target="_blank" rel="noopener noreferrer">use WhatsApp</a>.
                      </p>
                    </div>
                  )}

                  <button type="submit" className="ct-btn ct-btn--primary ct-submit" disabled={sending}>
                    {sending ? (
                      <>
                        <span className="ct-spinner" aria-hidden="true" />
                        <span>Sending…</span>
                      </>
                    ) : (
                      <>
                        <span>Send message</span>
                        <span className="ct-btn__icon" aria-hidden="true">{Icon.send}</span>
                      </>
                    )}
                  </button>
                  <p className="ct-privacy">We will only use your details to reply to your enquiry.</p>
                </form>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}