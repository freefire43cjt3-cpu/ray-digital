import React, { useState } from "react";
import Reveal from "../components/Reveal";
import "./Contact.css";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    business: "",
    service: "",
    message: "",
  });

  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch(
        "https://formspree.io/f/mdekglyz",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        throw new Error("Your message could not be sent. Please try again.");
      }

      setStatus("success");

      setFormData({
        name: "",
        email: "",
        business: "",
        service: "",
        message: "",
      });
    } catch (error) {
      setStatus("error");
      setErrorMessage(error.message);
    }
  };

  return (
    <section className="contact section" id="contact">
      <div className="container">
        <Reveal>
          <div className="contact-heading">
            <span className="contact-label">06 / LET'S CONNECT</span>

            <h2 className="contact-title">
              Have a vision?
              <br />
              <span>Let's make it real.</span>
            </h2>

            <p className="contact-intro">
              Tell us about your business and what you have
              in mind. Let's create something meaningful together.
            </p>
          </div>
        </Reveal>

        <div className="contact-layout">
          <Reveal direction="left">
            <div className="contact-info">
              <span className="contact-info-label">
                START A CONVERSATION
              </span>

              <h3>
                Let's build something
                <br />
                worth remembering.
              </h3>

              <p>
                Whether you need a new website or want to
                improve an existing one, we'd love to hear
                about your project.
              </p>

              <div className="contact-links">
                <a href="mailto:charlessamuelraymond@gmail.com">
                  <span>EMAIL</span>
                  charlessamuelraymond@gmail.com
                  <span className="contact-link-arrow">↗</span>
                </a>

                <a
                  href="https://wa.me/2348136362066"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>WHATSAPP</span>
                  Let's chat about your project
                  <span className="contact-link-arrow">↗</span>
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right" delay={150}>
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-form-heading">
                <span>PROJECT ENQUIRY</span>
                <span>LET'S TALK ↗</span>
              </div>

              <div className="contact-form-grid">
                <div className="contact-field">
                  <label htmlFor="contact-name">Your name</label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contact-email">Email address</label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-business">Business / Brand</label>
                <input
                  id="contact-business"
                  type="text"
                  name="business"
                  placeholder="Your business name"
                  value={formData.business}
                  onChange={handleChange}
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-service">What do you need?</label>
                <select
                  id="contact-service"
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>
                    Select a service
                  </option>
                  <option value="Business Website">
                    Business Website
                  </option>
                  <option value="Landing Page">
                    Landing Page
                  </option>
                  <option value="Website Redesign">
                    Website Redesign
                  </option>
                  <option value="Other">
                    Something else
                  </option>
                </select>
              </div>

              <div className="contact-field">
                <label htmlFor="contact-message">
                  Tell us about your project
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  placeholder="A little about your business, goals and what you need..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              {status === "success" && (
                <p className="contact-feedback contact-success" role="status">
                  Thank you! Your enquiry has been submitted successfully.
                </p>
              )}

              {status === "error" && (
                <p className="contact-feedback contact-error" role="alert">
                  {errorMessage}
                </p>
              )}

              <button
                className="contact-submit"
                type="submit"
                disabled={status === "loading"}
              >
                {status === "loading"
                  ? "SENDING..."
                  : "SEND PROJECT ENQUIRY ↗"}
              </button>

              <p className="contact-form-note">
                Your project details will be sent securely through our enquiry form.
              </p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default Contact;