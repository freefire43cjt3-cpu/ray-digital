import React from "react";
import Logo from "./Logo";
import "./Footer.css";

function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Our Work", href: "#projects" },
    { label: "Process", href: "#process" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-main">
          <div className="footer-brand">
            <Logo variant="dark" />

            <p>
              We create modern digital experiences
              that help businesses stand out and grow.
            </p>

            <a href="mailto:charlessamuelraymond@gmail.com">
              charlessamuelraymond@gmail.com ↗
            </a>
          </div>

          <div className="footer-navigation">
            <h3>Explore</h3>

            <ul>
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-connect">
            <h3>Let's Connect</h3>

            <p>
              Have a project in mind? Let's create
              something meaningful together.
            </p>

            <a
              href="https://wa.me/2348136362066"
              target="_blank"
              rel="noreferrer"
            >
              Start a Conversation ↗
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {currentYear} RAY DIGITAL. All rights reserved.
          </p>

          <p className="footer-tagline">
            YOUR BUSINESS, ONLINE.
          </p>

          <a href="#home" className="footer-back-top">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;