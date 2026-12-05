/* ============================================================
   RAY DIGITAL: PROJECTS DATA
   Edit this file to add, change or remove projects.
   You never need to touch Projects.jsx.

   FIELDS
   id          unique, lowercase, no spaces (e.g. "my-project")
   title       project name
   category    short label shown on the project
   description 1 to 2 sentences
   image       path to your real screenshot, e.g. "/images/farida.webp"
               (file goes in public/images/). Leave "" to use the
               built-in illustrative preview.
   liveUrl     full website address, e.g. "https://example.com"
               Leave "" until you have it. The View Project button
               stays disabled until you add a real URL.
   mobileImage optional phone screenshot (shown beside the laptop mockup)
   tech        optional list, e.g. ["React", "Supabase"]. Leave [] to hide.
   device      3D mockup: "laptop" | "browser" | "monitor"
   accent      main colour of the project (used for lighting)
   preview     colours and text for the built-in illustrative preview
   ============================================================ */

const projects = [
  {
    id: "platinum-farida",
    title: "Platinum Farida",
    category: "Food / Meat Delivery",
    description:
      "A modern website for a meat and food delivery business, designed around a bold red and white identity.",
    // image: "/images/platinum.jpeg",
    liveUrl: "https://www.platinumfarida.com",
    tech: [],
    device: "laptop",
    accent: "#e0243a",
    preview: {
      style: "delivery",
      brand: "PLATINUM FARIDA",
      headline: ["Fresh Meat,", "Delivered."],
      cta: "Order Now",
      colors: { primary: "#d9202f", dark: "#8c1020", light: "#ffffff" },
    },
  },
  {
    id: "savore",
    title: "SAVORÉ",
    category: "Restaurant",
    description:
      "An elegant restaurant website, designed to feel refined, warm and inviting from the first screen.",
    image: "",
    liveUrl: "https://savore-grill-house.vercel.app",
    tech: [],
    device: "browser",
    accent: "#c9a96e",
    preview: {
      style: "elegant",
      brand: "SAVORÉ",
      tagline: "FINE DINING",
      headline: ["An evening", "worth savouring."],
      cta: "Reserve a Table",
      colors: { primary: "#c9a96e", dark: "#12100e", light: "#f3ead9" },
    },
  },
  {
    id: "havenstone-estate",
    title: "Havenstone Estate",
    category: "Real Estate",
    description:
      "A premium property website, designed to present listings clearly and help buyers find the right home.",
    image: "",
    liveUrl: "https://havenstone-estate.vercel.app",
    tech: [],
    device: "monitor",
    accent: "#3d6cff",
    preview: {
      style: "estate",
      brand: "HAVENSTONE",
      headline: ["Find a place", "you’ll call home."],
      cta: "Search",
      colors: { primary: "#2a56d6", dark: "#0b1a3a", light: "#f3f6fc" },
    },
  },

  /* ---------- ADD A NEW PROJECT: copy this block ----------
  {
    id: "new-project",
    title: "Project Name",
    category: "Category",
    description: "A short description.",
    image: "/images/new-project.webp",
    liveUrl: "https://your-website.com",
    tech: ["React"],
    device: "laptop",
    accent: "#1b5efc",
    preview: {
      style: "delivery",
      brand: "BRAND",
      headline: ["Line one", "Line two."],
      cta: "Learn More",
      colors: { primary: "#1b5efc", dark: "#0b1a3a", light: "#ffffff" },
    },
  },
  --------------------------------------------------------- */
];

export default projects;