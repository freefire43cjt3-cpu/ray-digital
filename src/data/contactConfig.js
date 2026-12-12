/* ============================================================
   RAY DIGITAL: CONTACT CONFIG
   Everything the Contact section uses lives in this file.
   You never need to edit Contact.jsx or Contact.css.

   STEP 1 (required): paste your Formspree form ID below.
   Find it in your OLD Contact.jsx. Look for something like
       https://formspree.io/f/xyzabcde      or      useForm("xyzabcde")
   The ID is the part after /f/ (here: xyzabcde).
   ============================================================ */

const contactConfig = {
  /* <-- PASTE YOUR EXISTING FORMSPREE ID HERE, between the quotes */
  formspreeId: "mdekglyz",

  /* Direct contact details */
  email: "charlessamuelraymond@gmail.com",
  whatsapp: "https://wa.me/2348136362066",
  whatsappMessage: "Hello RAY DIGITAL, I would like to discuss a project.",
  x: "https://x.com/rayghog?s=11",
  xHandle: "@rayghog",

  /* Text on the section */
  kicker: "GET IN TOUCH",
  title: "Let’s bring your business",
  accent: "online.",
  lead: "Tell us about your project and we will get back to you with the next steps. Just a conversation about what you need, with no pressure.",

  /* What the email you receive is titled */
  emailSubject: "New enquiry from the RAY DIGITAL website",

  /* Form choices. Edit freely. */
  projectTypes: ["Business Website", "Landing Page", "Website Redesign", "Something else"],

  /* Budget choices. Replace these with real Naira ranges when you are ready,
     for example "₦150,000 to ₦300,000". They are only options in a list. */
  budgets: [
    "Not sure yet",
    "Starter package range",
    "Business package range",
    "Premium package range",
    "Custom, above Premium",
  ],
};

export default contactConfig;