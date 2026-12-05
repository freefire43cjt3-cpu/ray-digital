import React from "react";
import "./Logo.css";

function Logo({ variant = "dark", className = "" }) {
  return (
    <a
      href="/"
      className={`ray-logo ray-logo-${variant} ${className}`}
      aria-label="RAY DIGITAL home"
    >
      <svg
        className="ray-logo-symbol"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ray-gradient" x1="5" y1="55" x2="58" y2="5">
            <stop offset="0%" stopColor="#7DE3F4" />
            <stop offset="48%" stopColor="#2F6BFF" />
            <stop offset="100%" stopColor="#7A5AF8" />
          </linearGradient>
        </defs>

        <path
          d="M13 53V11H34C46 11 52 17 52 27C52 35 47 40 39 42L54 53H38L25 42H27C34 42 38 37 38 28C38 22 35 19 28 19H22V53H13Z"
          fill="url(#ray-gradient)"
        />

        <path
          d="M27 42L47 57"
          stroke="url(#ray-gradient)"
          strokeWidth="5"
          strokeLinecap="round"
        />

        <path
          d="M52 5L54 11L60 13L54 15L52 21L50 15L44 13L50 11L52 5Z"
          fill="#7DE3F4"
        />
      </svg>

      <span className="ray-logo-text">
        <span className="ray-logo-name">RAY</span>
        <span className="ray-logo-subtitle">DIGITAL</span>
      </span>
    </a>
  );
}

export default Logo;