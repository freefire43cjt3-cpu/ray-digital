/* ============================================================
   RAY DIGITAL: PRICING CONFIG
   ============================================================ */

const whatsappNumber = "2348136362066";

const createWhatsAppLink = (message) =>
  `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

const pricingConfig = {
  section: {
    kicker: "OUR PACKAGES",
    title: "Choose the package that",
    accent: "fits your business.",
    lead: "Clear packages for every stage of growth. If your project needs something different, you can request a custom quote.",
  },

  currency: "₦",

  packages: [
    {
      id: "starter",
      name: "Starter Website",
      tagline: "For small businesses and startups.",
      price: 150000,
      priceNote: "",
      tier: 1,
      tone: "a",
      highlight: false,
      badge: "",
      cta: "Get Started",
      whatsappUrl: createWhatsAppLink(
        "Hello RAY DIGITAL, I'm interested in the Starter Website package priced at ₦150,000. I'd like to discuss my project."
      ),
      features: [
        "Professional business website",
        "Responsive design",
        "Contact form",
        "Basic SEO setup",
      ],
    },
    {
      id: "business",
      name: "Business Website",
      tagline: "For growing businesses and established brands.",
      price: 250000,
      priceNote: "",
      tier: 2,
      tone: "b",
      highlight: true,
      badge: "Recommended",
      cta: "Get Started",
      whatsappUrl: createWhatsAppLink(
        "Hello RAY DIGITAL, I'm interested in the Business Website package priced at ₦250,000. I'd like to discuss my project."
      ),
      features: [
        "Custom website design",
        "Multiple pages",
        "Advanced interactions",
        "Contact and enquiry functionality",
        "SEO foundations",
      ],
    },
    {
      id: "premium",
      name: "Premium Website",
      tagline: "For businesses that want a more advanced digital experience.",
      price: 350000,
      priceNote: "",
      tier: 3,
      tone: "c",
      highlight: false,
      badge: "",
      cta: "Get Started",
      whatsappUrl: createWhatsAppLink(
        "Hello RAY DIGITAL, I'm interested in the Premium Website package priced at ₦350,000. I'd like to discuss my project."
      ),
      features: [
        "Premium custom design",
        "Advanced animations and interactions",
        "More complex functionality",
        "Enhanced user experience",
      ],
    },
  ],

  custom: {
    kicker: "CUSTOM PROJECTS",
    title: "Need something different?",
    text: "Have unique requirements? Tell us about your project and request a quote prepared around it.",
    cta: "Request a Custom Quote",
  },

  note: "All prices are shown in Nigerian Naira (₦).",
};

export default pricingConfig;