/* ============================================================
   RAY DIGITAL: FAQ CONFIG
   All the questions and answers live in this file.
   You never need to edit FAQ.jsx or FAQ.css.

   IMPORTANT: the answers below are deliberately general. They do not
   promise prices, deadlines, payment terms or support plans.
   Read each one and edit it to match how you really work
   (for example, add your usual project time or payment steps).

   To add a question, copy one { q, a } block. Keep each answer as
   plain text (no HTML). Search engines read these answers too.
   ============================================================ */

const faqConfig = {
  section: {
    kicker: "FAQ",
    title: "Frequently asked",
    accent: "questions.",
    lead: "Everything you may want to know before starting your project. Can’t find your answer? Send us a message and we will help.",
  },

  /* Which question starts open: a number (0 is the first) or null for all closed */
  defaultOpen: 0,

  /* The help card under the intro */
  help: {
    title: "Still have a question?",
    text: "Message us directly and we will get back to you.",
    whatsappUrl: "https://wa.me/2348136362066",
    whatsappMessage: "Hello RAY DIGITAL, I have a question about a website project.",
    whatsappLabel: "Ask on WhatsApp",
    contactLabel: "Use the contact form",
  },

  items: [
    {
      q: "What services does RAY DIGITAL offer?",
      a: "RAY DIGITAL offers three services: Business Websites, Landing Pages and Website Redesigns. Each one is designed to help your business look professional and reach customers online.",
    },
    {
      q: "How much does a website cost?",
      a: "The cost depends on the package you choose and what your project needs. You can see our packages in the Pricing section, with prices in Nigerian Naira (₦). If your project is unique, you can request a custom quote.",
    },
    {
      q: "How long does a project take?",
      a: "The timeline depends on the size of the website, how complex it is, and how quickly you can share your content and feedback. We will talk through your project and agree a clear timeline with you before work begins.",
    },
    {
      q: "What information do I need to provide?",
      a: "It helps to have your business name, your logo and brand colours, the text and images you want on the website, the pages you need, and examples of websites you like. If you do not have everything ready, tell us and we will guide you.",
    },
    {
      q: "Will my website work on mobile phones?",
      a: "Yes. Every website is designed to be responsive, so it looks and works well on phones, tablets, laptops and desktop screens.",
    },
    {
      q: "Can you redesign my existing website?",
      a: "Yes. Our Website Redesign service turns an outdated website into a modern, attractive and user-friendly experience. Send us a link to your current website and tell us what you would like to improve.",
    },
    {
      q: "Can you update my website after it is launched?",
      a: "Yes, updates after launch can be arranged. Tell us what you would like to change, such as new text, images or pages, and we will let you know how we can help.",
    },
    {
      q: "Do you offer website maintenance?",
      a: "Ongoing maintenance can be discussed depending on your needs. Contact us with what you would like looked after and we will advise you on the best option for your website.",
    },
    {
      q: "How do payments work?",
      a: "Payment terms are agreed with you before the project starts, so you know exactly what to expect. Prices are shown in Nigerian Naira (₦). Contact us to discuss the details for your project.",
    },
    {
      q: "How do I get started?",
      a: "Send us a message through the contact form or on WhatsApp. Tell us about your business and what you need, and we will discuss your project and recommend the best package for you.",
    },
  ],
};

export default faqConfig;