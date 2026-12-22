import { useRef, useState } from "react";

import Navbar from "../components/Navbar";
import HomeSection from "../sections/Home";
import About from "../sections/About";
import Services from "../sections/Services";
import Work from "../sections/Projects";
import Pricing from "../sections/Pricing";
import FAQ from "../components/FAQ/FAQ";
import Testimonials from "../sections/Testimonials";
import WhatsAppButton from "../components/WhatsAppButton";
import Preloader from "../components/Preloader";
import useSceneLifecycle from "../hooks/useSceneLifecycle";
import FpsLimit from "../components/FpsLimit";
import Contact from "../sections/Contact";
import Footer from "../components/Footer";

function Home() {
  const sectionRef = useRef(null);
const { mount: mount3D, active } = useSceneLifecycle(sectionRef);

  return (
    <>
      <Navbar />

      <main>
        <HomeSection />
        <About />
        <Services />
        <Work />
        <Pricing />
        <FAQ />
        <Testimonials />
        <WhatsAppButton />
        <Preloader />
        <Contact />
        <Footer />
      </main>
    </>
  );
}

export default Home;
