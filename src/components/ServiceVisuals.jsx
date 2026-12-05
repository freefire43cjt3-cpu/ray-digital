import "./ServiceVisuals.css";

/* Three CSS 3D mini-scenes. Pure markup: all motion lives in ServiceVisuals.css */

/* 01. Business Websites: layered browser windows, rotating ring and cube */
export function WebsiteVisual() {
  return (
    <div className="vz v1">
      <span className="v1__ring" />
      <div className="v1__screen v1__screen--3" />
      <div className="v1__screen v1__screen--2" />
      <div className="v1__win">
        <div className="v1__bar">
          <i />
          <i />
          <i />
          <b />
        </div>
        <div className="v1__body">
          <div className="v1__text">
            <span className="v1__l v1__l--w" />
            <span className="v1__l v1__l--b" />
            <span className="v1__l" />
            <span className="v1__pill" />
          </div>
          <span className="v1__img" />
        </div>
        <div className="v1__cards">
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="v1__cubewrap">
        <span className="cube">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}

/* 02. Landing Pages: campaign panel, glowing CTA, cursor click */
export function LandingVisual() {
  return (
    <div className="vz v2">
      <div className="v2__layer v2__layer--3" />
      <div className="v2__layer v2__layer--2" />
      <div className="v2__panel">
        <div className="v2__nav">
          <i />
          <i />
          <i />
        </div>
        <span className="v2__h v2__h--w" />
        <span className="v2__h v2__h--v" />
        <span className="v2__hero" />
        <span className="v2__t" />
        <span className="v2__t v2__t--s" />
        <span className="v2__sweep" />
      </div>
      <span className="v2__cta" />
      <span className="v2__ripple" />
      <span className="v2__badge">
        <svg viewBox="0 0 24 24" width="16" height="16">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#f6f6fc" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <svg className="v2__cursor" viewBox="0 0 24 24" width="26" height="26">
        <path d="M5 3l14 7-6 2-2 6z" fill="#f6f6fc" stroke="#1b5efc" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/* 03. Website Redesigns: old layout becomes a new one as a light beam sweeps */
export function RedesignVisual() {
  return (
    <div className="vz v3">
      <span className="v3__ring" />
      <div className="v3__old">
        <span className="o o--1" />
        <span className="o o--2" />
        <span className="o o--3" />
        <span className="o o--4" />
        <span className="o o--5" />
      </div>
      <div className="v3__new">
        <div className="n-bar">
          <i />
          <i />
          <i />
        </div>
        <span className="n n--1" />
        <span className="n n--2" />
        <span className="n n--hero" />
        <div className="n-cards">
          <span />
          <span />
        </div>
        <span className="n n--btn" />
      </div>
      <span className="v3__beam" />
      <span className="v3__dot v3__dot--1" />
      <span className="v3__dot v3__dot--2" />
    </div>
  );
}