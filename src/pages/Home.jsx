import React from "react";

import Navbar from "../components/Navbar";
import HomeSection from "../sections/Home";
import About from "../sections/About";
import Services from "../sections/Services";
import Work from "../sections/Projects";
import Pricing from "../sections/Pricing";
import Testimonials from "../sections/Testimonials";
import WhatsAppButton from "../components/WhatsAppButton";
import  Preloader from "../components/Preloader";

function Home() {
  return (
    <>
      <Navbar />

      <main>
        <HomeSection />
        <About />
        <Services />
        <Work />
        <Pricing />
        <Testimonials />
        <WhatsAppButton />
        <Preloader />
      </main>
    </>
  );
}

export default Home;