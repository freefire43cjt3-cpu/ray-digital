/* Illustrative website previews, drawn with the Canvas 2D API.
   They are used as screen textures in the 3D scene and in the no-WebGL
   fallback. They only appear when a project has no real screenshot. */

export const DESKTOP = { w: 1280, h: 800 };
export const PHONE = { w: 540, h: 1100 };
export const CARD = { w: 600, h: 420 };
export const KEYS = { w: 1024, h: 512 };

const SANS = '"Inter", "Segoe UI", Arial, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

/* ---------- drawing helpers ---------- */
function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fillRR(ctx, x, y, w, h, r, fill, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function strokeRR(ctx, x, y, w, h, r, stroke, width = 2, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function circle(ctx, x, y, r, fill, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function text(ctx, str, x, y, { font, color, align = "left", spacing = 0, alpha = 1 }) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function cardShadow(ctx, x, y, w, h, r, fill, border) {
  ctx.save();
  ctx.shadowColor = "rgba(15, 25, 60, 0.18)";
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  if (border) strokeRR(ctx, x, y, w, h, r, border, 1.5);
}

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

/* ---------- 1. delivery style (red and white) ---------- */
function deliveryDesktop(ctx, pv) {
  const { primary, dark, light } = pv.colors;
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 1280, 800);

  circle(ctx, 78, 48, 19, primary);
  circle(ctx, 78, 48, 7, light);
  text(ctx, pv.brand, 108, 57, { font: `800 24px ${SANS}`, color: primary, spacing: 1 });
  ["Home", "Menu", "About", "Contact"].forEach((t, i) =>
    text(ctx, t, 560 + i * 104, 55, { font: `500 18px ${SANS}`, color: "#5b6070" })
  );
  fillRR(ctx, 1040, 22, 160, 52, 26, primary);
  text(ctx, pv.cta, 1120, 56, { font: `700 18px ${SANS}`, color: "#ffffff", align: "center" });

  ctx.fillStyle = gradient(ctx, 0, 96, 1280, 526, [[0, primary], [1, dark]]);
  ctx.fillRect(0, 96, 1280, 430);

  circle(ctx, 990, 318, 210, "#ffffff", 0.08);
  circle(ctx, 990, 318, 150, "#ffffff", 0.12);
  circle(ctx, 990, 318, 104, "#ffffff", 0.95);
  circle(ctx, 990, 318, 74, primary, 0.18);
  fillRR(ctx, 944, 292, 92, 52, 26, primary, 0.85);
  circle(ctx, 1064, 250, 16, dark, 0.55);
  circle(ctx, 930, 392, 10, dark, 0.45);

  text(ctx, pv.headline[0], 80, 258, { font: `800 80px ${SANS}`, color: "#ffffff", spacing: -2 });
  text(ctx, pv.headline[1], 80, 345, { font: `800 80px ${SANS}`, color: "#ffffff", spacing: -2 });
  fillRR(ctx, 80, 380, 430, 14, 7, "#ffffff", 0.5);
  fillRR(ctx, 80, 410, 340, 14, 7, "#ffffff", 0.35);
  fillRR(ctx, 80, 452, 230, 62, 31, "#ffffff");
  text(ctx, pv.cta, 195, 491, { font: `700 21px ${SANS}`, color: primary, align: "center" });
  strokeRR(ctx, 330, 452, 190, 62, 31, "#ffffff", 2.5, 0.8);
  text(ctx, "View Menu", 425, 491, { font: `600 20px ${SANS}`, color: "#ffffff", align: "center" });

  for (let i = 0; i < 4; i += 1) {
    const x = 80 + i * 285;
    cardShadow(ctx, x, 566, 265, 180, 22, "#ffffff", "#eceef4");
    circle(ctx, x + 52, 622, 28, primary, 0.14);
    circle(ctx, x + 52, 622, 12, primary);
    fillRR(ctx, x + 28, 676, 150, 16, 8, "#1c2030", 0.85);
    fillRR(ctx, x + 28, 704, 200, 10, 5, "#9aa0b4", 0.7);
  }
}

/* ---------- 2. elegant style (dark, champagne) ---------- */
function elegantDesktop(ctx, pv) {
  const { primary, dark, light } = pv.colors;
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, 1280, 800);
  const g = ctx.createRadialGradient(640, 330, 30, 640, 330, 640);
  g.addColorStop(0, "rgba(201, 169, 110, 0.20)");
  g.addColorStop(1, "rgba(201, 169, 110, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);

  text(ctx, pv.brand, 80, 60, { font: `400 30px ${SERIF}`, color: primary, spacing: 6 });
  ["Menu", "Story", "Gallery", "Reservations"].forEach((t, i) =>
    text(ctx, t, 720 + i * 120, 58, { font: `400 17px ${SANS}`, color: light, alpha: 0.7, spacing: 1 })
  );
  ctx.fillStyle = "rgba(201, 169, 110, 0.28)";
  ctx.fillRect(80, 96, 1120, 1);

  text(ctx, pv.tagline || "", 640, 214, { font: `600 16px ${SANS}`, color: primary, align: "center", spacing: 9 });
  text(ctx, pv.headline[0], 640, 308, { font: `400 78px ${SERIF}`, color: light, align: "center" });
  text(ctx, pv.headline[1], 640, 392, { font: `italic 400 78px ${SERIF}`, color: light, align: "center" });
  strokeRR(ctx, 500, 442, 280, 62, 31, primary, 2);
  text(ctx, pv.cta, 640, 481, { font: `500 19px ${SANS}`, color: primary, align: "center", spacing: 1 });

  [340, 640, 940].forEach((x, i) => {
    const y = 700;
    circle(ctx, x, y, 118, "#1b1815");
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 118, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(201, 169, 110, 0.4)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    circle(ctx, x, y, 84, "#25201b");
    const dish = ctx.createRadialGradient(x - 10, y - 10, 4, x, y, 40);
    dish.addColorStop(0, i === 1 ? "#e6cf9c" : "#c9a96e");
    dish.addColorStop(1, "#7a5f2e");
    circle(ctx, x, y, 38, dish);
    circle(ctx, x + 56, y - 52, 6, primary, 0.8);
  });
}

/* ---------- 3. estate style (navy, blue) ---------- */
function estateDesktop(ctx, pv) {
  const { primary, dark, light } = pv.colors;
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 1280, 800);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1280, 96);
  text(ctx, pv.brand, 80, 58, { font: `800 24px ${SANS}`, color: dark, spacing: 4 });
  ["Buy", "Rent", "Sell", "Agents"].forEach((t, i) =>
    text(ctx, t, 650 + i * 104, 56, { font: `500 18px ${SANS}`, color: "#5b6070" })
  );
  fillRR(ctx, 1040, 22, 160, 52, 26, dark);
  text(ctx, "Contact", 1120, 56, { font: `700 18px ${SANS}`, color: "#ffffff", align: "center" });

  ctx.fillStyle = gradient(ctx, 0, 96, 1280, 480, [[0, dark], [1, primary]]);
  ctx.fillRect(0, 96, 1280, 384);
  const builds = [[700, 90, 190], [800, 70, 260], [880, 110, 220], [1000, 80, 300], [1090, 100, 240], [1200, 80, 180]];
  builds.forEach(([x, w, h]) => {
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.fillRect(x, 480 - h, w, h);
    for (let wy = 480 - h + 16; wy < 470; wy += 26) {
      for (let wx = x + 10; wx < x + w - 10; wx += 20) {
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fillRect(wx, wy, 8, 12);
      }
    }
  });
  text(ctx, pv.headline[0], 80, 238, { font: `800 70px ${SANS}`, color: "#ffffff", spacing: -2 });
  text(ctx, pv.headline[1], 80, 316, { font: `800 70px ${SANS}`, color: "#ffffff", spacing: -2 });
  fillRR(ctx, 80, 346, 400, 13, 6, "#ffffff", 0.45);

  cardShadow(ctx, 80, 410, 1120, 122, 26, "#ffffff");
  ["Location", "Property type", "Budget"].forEach((t, i) => {
    const x = 122 + i * 330;
    text(ctx, t, x, 456, { font: `600 15px ${SANS}`, color: "#8a90a6", spacing: 0.5 });
    fillRR(ctx, x, 474, 200, 14, 7, "#1c2030", 0.8);
    if (i < 2) {
      ctx.fillStyle = "#e6e9f2";
      ctx.fillRect(x + 285, 440, 1.5, 62);
    }
  });
  fillRR(ctx, 1010, 438, 160, 66, 33, primary);
  text(ctx, pv.cta, 1090, 480, { font: `700 20px ${SANS}`, color: "#ffffff", align: "center" });

  for (let i = 0; i < 3; i += 1) {
    const x = 80 + i * 390;
    cardShadow(ctx, x, 574, 360, 212, 22, "#ffffff", "#e7ebf4");
    ctx.save();
    rr(ctx, x + 14, 588, 332, 112, 14);
    ctx.clip();
    ctx.fillStyle = gradient(ctx, x, 588, x + 332, 700, [[0, i === 1 ? primary : dark], [1, i === 2 ? "#6f8cff" : primary]]);
    ctx.fillRect(x + 14, 588, 332, 112);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(x + 60, 640, 70, 60);
    ctx.fillRect(x + 150, 620, 90, 80);
    ctx.restore();
    fillRR(ctx, x + 28, 600, 70, 24, 12, "#ffffff", 0.9);
    fillRR(ctx, x + 28, 722, 170, 14, 7, "#1c2030", 0.85);
    fillRR(ctx, x + 28, 748, 120, 10, 5, "#9aa0b4", 0.7);
  }
}

/* ---------- Desktop screen ---------- */
export function paintDesktop(ctx, project) {
  const pv = project.preview || {};
  const safe = { colors: { primary: "#1b5efc", dark: "#0b1a3a", light: "#ffffff" }, headline: [project.title, ""], brand: project.title, cta: "Learn More", ...pv };
  if (safe.style === "elegant") elegantDesktop(ctx, safe);
  else if (safe.style === "estate") estateDesktop(ctx, safe);
  else deliveryDesktop(ctx, safe);
}

/* ---------- Phone screen (portrait 540 x 1100) ---------- */
export function paintPhone(ctx, project) {
  const pv = project.preview || {};
  const colors = pv.colors || { primary: "#1b5efc", dark: "#0b1a3a", light: "#ffffff" };
  const { primary, dark, light } = colors;
  const darkTheme = pv.style === "elegant";
  const bg = darkTheme ? dark : light;
  const ink = darkTheme ? light : "#1c2030";
  const headline = pv.headline || [project.title, ""];

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 540, 1100);
  fillRR(ctx, 40, 26, 70, 14, 7, ink, 0.55);
  fillRR(ctx, 430, 26, 70, 14, 7, ink, 0.55);

  text(ctx, pv.brand || project.title, 40, 100, {
    font: darkTheme ? `400 26px ${SERIF}` : `800 24px ${SANS}`,
    color: darkTheme ? primary : (pv.style === "estate" ? dark : primary),
    spacing: darkTheme ? 5 : 2,
  });
  fillRR(ctx, 440, 74, 60, 8, 4, ink, 0.7);
  fillRR(ctx, 440, 92, 60, 8, 4, ink, 0.7);

  const hx = 28;
  const hy = 140;
  ctx.save();
  rr(ctx, hx, hy, 484, 470, 34);
  ctx.clip();
  ctx.fillStyle = darkTheme
    ? gradient(ctx, 0, hy, 0, hy + 470, [[0, "#2a2319"], [1, "#171310"]])
    : gradient(ctx, hx, hy, hx + 484, hy + 470, [[0, primary], [1, dark]]);
  ctx.fillRect(hx, hy, 484, 470);
  circle(ctx, 420, 220, 130, "#ffffff", 0.1);
  circle(ctx, 420, 220, 80, "#ffffff", darkTheme ? 0.08 : 0.16);
  ctx.restore();
  if (darkTheme) strokeRR(ctx, hx, hy, 484, 470, 34, primary, 1.5, 0.4);
  text(ctx, headline[0], 64, 330, { font: darkTheme ? `400 54px ${SERIF}` : `800 54px ${SANS}`, color: darkTheme ? light : "#ffffff", spacing: -1 });
  text(ctx, headline[1], 64, 398, { font: darkTheme ? `italic 400 54px ${SERIF}` : `800 54px ${SANS}`, color: darkTheme ? light : "#ffffff", spacing: -1 });
  fillRR(ctx, 64, 430, 290, 12, 6, "#ffffff", 0.45);
  if (darkTheme) {
    strokeRR(ctx, 64, 494, 230, 62, 31, primary, 2);
    text(ctx, pv.cta || "", 179, 533, { font: `500 19px ${SANS}`, color: primary, align: "center" });
  } else {
    fillRR(ctx, 64, 494, 210, 62, 31, "#ffffff");
    text(ctx, pv.cta || "", 169, 533, { font: `700 20px ${SANS}`, color: darkTheme ? primary : primary, align: "center" });
  }

  for (let i = 0; i < 2; i += 1) {
    const x = 28 + i * 248;
    cardShadow(ctx, x, 650, 236, 250, 24, darkTheme ? "#1d1a17" : "#ffffff", darkTheme ? "rgba(201,169,110,0.3)" : "#eceef4");
    circle(ctx, x + 56, 712, 28, primary, 0.2);
    circle(ctx, x + 56, 712, 12, primary);
    fillRR(ctx, x + 24, 780, 140, 16, 8, ink, 0.85);
    fillRR(ctx, x + 24, 810, 180, 10, 5, ink, 0.4);
  }
  fillRR(ctx, 28, 940, 484, 70, 35, primary);
  text(ctx, pv.cta || "", 270, 984, { font: `700 22px ${SANS}`, color: darkTheme ? dark : "#ffffff", align: "center" });
}

/* ---------- Floating listing card (600 x 420) ---------- */
export function paintCard(ctx, project) {
  const pv = project.preview || {};
  const colors = pv.colors || { primary: "#1b5efc", dark: "#0b1a3a", light: "#ffffff" };
  const { primary, dark } = colors;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 600, 420);
  ctx.fillStyle = gradient(ctx, 0, 0, 600, 250, [[0, dark], [1, primary]]);
  ctx.fillRect(0, 0, 600, 250);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(70, 130, 110, 120);
  ctx.fillRect(210, 90, 140, 160);
  ctx.fillRect(390, 120, 120, 130);
  fillRR(ctx, 28, 24, 110, 36, 18, "#ffffff", 0.92);
  fillRR(ctx, 28, 282, 300, 22, 11, "#1c2030", 0.88);
  fillRR(ctx, 28, 322, 210, 14, 7, "#9aa0b4", 0.8);
  fillRR(ctx, 28, 358, 120, 36, 18, primary);
  fillRR(ctx, 164, 358, 120, 36, 18, "#e7ebf4");
}

/* ---------- Laptop keyboard (1024 x 512) ---------- */
export function paintKeyboard(ctx) {
  ctx.fillStyle = "#0f1220";
  ctx.fillRect(0, 0, 1024, 512);
  const rows = [14, 14, 13, 12, 10];
  rows.forEach((count, r) => {
    const kw = (960 - (count - 1) * 8) / count;
    for (let i = 0; i < count; i += 1) {
      const x = 32 + i * (kw + 8);
      const y = 28 + r * 70;
      fillRR(ctx, x, y, kw, 56, 8, "#1b2036");
      strokeRR(ctx, x, y, kw, 56, 8, "#2b3250", 1.5);
    }
  });
}

/* ---------- Real screenshot, cropped to fill (like object-fit: cover) ---------- */
export function paintImageCover(ctx, img, w, h) {
  const ir = img.width / img.height;
  const cr = w / h;
  let sw = img.width;
  let sh = img.height;
  let sx = 0;
  let sy = 0;
  if (ir > cr) {
    sw = img.height * cr;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / cr;
    sy = 0;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
}

/* Turns "/images/x.webp" into a path that also works if the site is hosted in a sub-folder */
export function resolveSrc(src) {
  if (!src) return "";
  if (/^(https?:)?\/\//.test(src)) return src;
  const base = process.env.PUBLIC_URL || "";
  return `${base}${src.startsWith("/") ? "" : "/"}${src}`;
}