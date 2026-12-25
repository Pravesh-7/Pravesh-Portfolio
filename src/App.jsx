import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { NAV_LINKS } from './data/portfolioData';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Hero from './sections/Hero';
import About from './sections/About';
import Skills from './sections/Skills';
import Projects from './sections/Projects';
import Education from './sections/Education';
import Achievements from './sections/Achievements';
import Contact from './sections/Contact';
import LottieVisual from './components/LottieVisual';
import heroDeveloperAnimation from './assets/animations/hero-developer.json';

/**
 * Root portfolio application managing active section scroll-spy and reduced-motion configuration.
 */
export default function App() {
  const [activeSection, setActiveSection] = useState('home');

  const navigateToSection = useCallback((sectionId) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((link) => link.id);
    const sectionElements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (sectionElements.length === 0) return undefined;

    const handleScrollSpy = () => {
      const scrollPosition = window.scrollY + 140;
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;

      if (nearBottom) {
        setActiveSection(sectionIds[sectionIds.length - 1]);
        return;
      }

      let current = sectionIds[0];
      for (const el of sectionElements) {
        if (el.offsetTop <= scrollPosition) {
          current = el.id;
        }
      }
      setActiveSection(current);
    };

    handleScrollSpy();
    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    window.addEventListener('resize', handleScrollSpy, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScrollSpy);
      window.removeEventListener('resize', handleScrollSpy);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="site-backdrop" aria-hidden="true">
        <LottieVisual
          animationData={heroDeveloperAnimation}
          loop={false}
          speed={0.65}
          staticFrame={71}
          decorative
          className="site-backdrop__lottie"
        />
      </div>

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar
        activeSection={activeSection}
        onNavigate={navigateToSection}
      />

      <main id="main-content" className="site-main">
        <Hero onNavigate={navigateToSection} />
        <About />
        <Skills />
        <Projects />
        <Education />
        <Achievements />
        <Contact />
      </main>

      <Footer onNavigate={navigateToSection} />
    </MotionConfig>
  );
}
