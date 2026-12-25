import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  ABOUT_DATA,
  ACHIEVEMENTS_DATA,
  CONTACT_DATA,
  EDUCATION_DATA,
  NAV_LINKS,
  PERSONAL_INFO,
  PROJECTS_DATA,
  SKILL_CATEGORIES,
} from './data/portfolioData';
import {
  fetchCurrentAdmin,
  fetchPublicPortfolio,
  getStoredAdminToken,
  setStoredAdminToken,
} from './services/portfolioApi';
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
import AdminLogin from './admin/AdminLogin';
import AdminPortal from './admin/AdminPortal';

const FALLBACK_PORTFOLIO = {
  personalInfo: PERSONAL_INFO,
  about: ABOUT_DATA,
  skills: SKILL_CATEGORIES,
  projects: PROJECTS_DATA,
  education: EDUCATION_DATA,
  achievements: ACHIEVEMENTS_DATA,
  contact: CONTACT_DATA,
};

const PUBLIC_CACHE_KEY = 'portfolio_public_cache_v1';

const readCachedPortfolio = () => {
  if (typeof window === 'undefined') return FALLBACK_PORTFOLIO;
  try {
    const raw = window.localStorage.getItem(PUBLIC_CACHE_KEY);
    if (!raw) return FALLBACK_PORTFOLIO;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.personalInfo) {
      return {
        personalInfo: parsed.personalInfo || PERSONAL_INFO,
        about: parsed.about || ABOUT_DATA,
        skills: Array.isArray(parsed.skills) ? parsed.skills : SKILL_CATEGORIES,
        projects: Array.isArray(parsed.projects) ? parsed.projects : PROJECTS_DATA,
        education: Array.isArray(parsed.education) ? parsed.education : EDUCATION_DATA,
        achievements: Array.isArray(parsed.achievements)
          ? parsed.achievements
          : ACHIEVEMENTS_DATA,
        contact: parsed.contact || CONTACT_DATA,
      };
    }
  } catch {
    // Ignore malformed cache entries
  }
  return FALLBACK_PORTFOLIO;
};

const writeCachedPortfolio = (data) => {
  if (typeof window === 'undefined' || !data?.personalInfo) return;
  try {
    window.localStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
};

const normalizePortfolioData = (data) => ({
  personalInfo: data.personalInfo || PERSONAL_INFO,
  about: data.about || ABOUT_DATA,
  skills: Array.isArray(data.skills) ? data.skills : SKILL_CATEGORIES,
  projects: Array.isArray(data.projects) ? data.projects : PROJECTS_DATA,
  education: Array.isArray(data.education) ? data.education : EDUCATION_DATA,
  achievements: Array.isArray(data.achievements) ? data.achievements : ACHIEVEMENTS_DATA,
  contact: data.contact || CONTACT_DATA,
});

const isAdminLocation = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.startsWith('/admin') ||
    window.location.hash.startsWith('#/admin')
  );
};

/**
 * Root portfolio application managing public portfolio hydration, scroll-spy, and /admin routing.
 */
export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [portfolio, setPortfolio] = useState(readCachedPortfolio);
  const [isAdminRoute, setIsAdminRoute] = useState(isAdminLocation);
  const [adminToken, setAdminToken] = useState(getStoredAdminToken);
  const [adminUser, setAdminUser] = useState(null);

  const loadPortfolio = useCallback(async () => {
    try {
      const data = await fetchPublicPortfolio();
      if (data && data.personalInfo) {
        const normalized = normalizePortfolioData(data);
        setPortfolio(normalized);
        writeCachedPortfolio(normalized);
      }
    } catch {
      // Keep cached/fallback portfolio data if backend API is temporarily offline
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchPublicPortfolio()
      .then((data) => {
        if (!cancelled && data && data.personalInfo) {
          const normalized = normalizePortfolioData(data);
          setPortfolio(normalized);
          writeCachedPortfolio(normalized);
        }
      })
      .catch(() => {
        // Keep cached/fallback portfolio data if backend API is temporarily offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isAdminRoute || !adminToken || adminUser) return;
    let cancelled = false;
    fetchCurrentAdmin(adminToken)
      .then((user) => {
        if (!cancelled) setAdminUser(user);
      })
      .catch(() => {
        if (!cancelled) {
          setStoredAdminToken('');
          setAdminToken('');
          setAdminUser(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isAdminRoute, adminToken, adminUser]);

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(isAdminLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigateRoute = useCallback((path) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setIsAdminRoute(path.startsWith('/admin'));
  }, []);

  const navigateToSection = useCallback(
    (sectionId) => {
      setActiveSection(sectionId);
      if (isAdminRoute) {
        if (typeof window !== 'undefined') {
          window.history.pushState({}, '', `/#${sectionId}`);
        }
        setIsAdminRoute(false);
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
        return;
      }
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [isAdminRoute]
  );

  useEffect(() => {
    if (isAdminRoute) return undefined;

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
  }, [isAdminRoute]);

  const handleAdminLogout = useCallback(() => {
    setStoredAdminToken('');
    setAdminToken('');
    setAdminUser(null);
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
        activeSection={isAdminRoute ? '' : activeSection}
        onNavigate={navigateToSection}
        personalInfo={portfolio.personalInfo}
      />

      <main id="main-content" className="site-main">
        {isAdminRoute ? (
          !adminToken ? (
            <AdminLogin
              onLoginSuccess={(session) => {
                setAdminToken(session.accessToken);
                setAdminUser(session.admin);
              }}
              onBackToSite={() => navigateRoute('/')}
            />
          ) : (
            <AdminPortal
              token={adminToken}
              admin={adminUser}
              onLogout={handleAdminLogout}
              onBackToSite={() => navigateRoute('/')}
              onContentUpdated={loadPortfolio}
            />
          )
        ) : (
          <>
            <Hero onNavigate={navigateToSection} personalInfo={portfolio.personalInfo} />
            <About about={portfolio.about} />
            <Skills skills={portfolio.skills} />
            <Projects projects={portfolio.projects} />
            <Education education={portfolio.education} />
            <Achievements achievements={portfolio.achievements} />
            <Contact contact={portfolio.contact} personalInfo={portfolio.personalInfo} />
          </>
        )}
      </main>

      <Footer
        onNavigate={navigateToSection}
        personalInfo={portfolio.personalInfo}
      />
    </MotionConfig>
  );
}
