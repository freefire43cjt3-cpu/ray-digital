import React from "react";
import "./ProjectCard.css";

function ProjectCard({
  title,
  category,
  description,
  image,
  link,
  number,
}) {
  return (
    <article className="project-card">
      <a
        href={link || "#"}
        className="project-card-image"
        target={link ? "_blank" : undefined}
        rel={link ? "noreferrer" : undefined}
        aria-label={`View ${title} project`}
      >
        {image ? (
          <img src={image} alt={`${title} website preview`} loading="lazy" />
        ) : (
          <div className="project-image-placeholder">
            <span>RAY DIGITAL</span>
          </div>
        )}

        <span className="project-card-arrow">↗</span>
      </a>

      <div className="project-card-content">
        <div className="project-card-meta">
          <span>{category}</span>
          {number && <span>{number}</span>}
        </div>

        <h3>{title}</h3>

        <p>{description}</p>

        {link && (
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="project-card-link"
          >
            View Project <span>↗</span>
          </a>
        )}
      </div>
    </article>
  );
}

export default ProjectCard;