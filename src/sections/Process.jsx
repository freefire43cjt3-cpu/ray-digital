import React from "react";
import Reveal from "../components/Reveal";
import "./Process.css";

const steps = [
  {
    number: "01",
    title: "Discovery",
    description:
      "We learn about your business, audience, goals and what you want your website to achieve.",
    tag: "UNDERSTAND",
  },
  {
    number: "02",
    title: "Strategy",
    description:
      "We plan the website structure, content direction and user experience around your goals.",
    tag: "PLAN",
  },
  {
    number: "03",
    title: "Design & Development",
    description:
      "We bring the plan to life with thoughtful design and responsive development.",
    tag: "CREATE",
  },
  {
    number: "04",
    title: "Launch",
    description:
      "We test the finished website, make final adjustments and prepare it for the world.",
    tag: "DELIVER",
  },
];

function Process() {
  return (
    <section className="process section" id="process">
      <div className="container">
        <Reveal>
          <div className="process-heading">
            <span className="process-label">04 / HOW WE WORK</span>

            <h2 className="process-title">
              A clear process.
              <br />
              <span>From idea to impact.</span>
            </h2>

            <p className="process-intro">
              Great digital experiences don't happen by accident.
              Every project follows a thoughtful process built
              around your business goals.
            </p>
          </div>
        </Reveal>

        <div className="process-list">
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 100}>
              <div className="process-step">
                <div className="process-step-number">
                  {step.number}
                </div>

                <div className="process-step-content">
                  <span className="process-step-tag">
                    {step.tag}
                  </span>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>

                <div className="process-step-arrow">↗</div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={200}>
          <div className="process-bottom">
            <span>YOUR IDEA DESERVES A GREAT EXECUTION.</span>
            <a href="#contact">LET'S BUILD IT ↗</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default Process;