import React from "react";
import "./Testimonials.css";

const Testimonials = () => {
  return (
    <section className="testimonials section" id="testimonials">
      <div className="container">
        <span className="section-label">CLIENT FEEDBACK</span>

        <h2 className="section-title">
          What people say <br />
          <span>about our work.</span>
        </h2>

        <div className="testimonials-empty">
          <p>
            Great partnerships start with great experiences.
            Client reviews will appear here soon.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;