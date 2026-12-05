import React, { useEffect, useState } from "react";
import Logo from "./Logo";
import "./Preloader.css";

function Preloader() {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let current = 0;

    const progressTimer = setInterval(() => {
      current += Math.floor(Math.random() * 8) + 3;

      if (current >= 100) {
        current = 100;
        clearInterval(progressTimer);
      }

      setProgress(current);
    }, 100);

    return () => clearInterval(progressTimer);
  }, []);

  useEffect(() => {
    if (progress < 100) return;

    const hideTimer = setTimeout(() => {
      setIsVisible(false);
    }, 500);

    return () => clearTimeout(hideTimer);
  }, [progress]);

  if (!isVisible) return null;

  return (
    <div
      className={`preloader ${progress === 100 ? "preloader-hidden" : ""}`}
      role="status"
      aria-label="Loading website"
    >
      <div className="preloader-content">
        <Logo variant="dark" />

        <div className="preloader-bottom">
          <div className="preloader-progress-track">
            <div
              className="preloader-progress-bar"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="preloader-info">
            <span>PREPARING YOUR EXPERIENCE</span>
            <span>{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Preloader;