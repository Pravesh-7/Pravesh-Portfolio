import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Menu, X, ChevronRight } from 'lucide-react';
import { NAV_LINKS, PERSONAL_INFO } from '../data/portfolioData';
import { handleResumeDownload, normalizePdfFileName } from '../utils/resumeDownload';
import Button from './Button';
import '../styles/navbar.css';

/**
 * Sticky responsive navigation bar with active section tracking and mobile drawer.
 */
export default function Navbar({ activeSection, onNavigate, personalInfo = PERSONAL_INFO }) {
  const info = personalInfo || PERSONAL_INFO;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 18);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLinkClick = (event, sectionId) => {
    event.preventDefault();
    setIsMobileMenuOpen(false);
    if (onNavigate) {
      onNavigate(sectionId);
    } else {
      const target = document.getElementById(sectionId);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <a
          href="#home"
          className="navbar__brand"
          onClick={(e) => handleLinkClick(e, 'home')}
          aria-label={`${info.name} - Go to top`}
        >
          <span className="navbar__brand-mark" aria-hidden="true">
            {info.initials}
          </span>
          <span>{info.name}</span>
        </a>

        <nav aria-label="Primary navigation">
          <ul
            className="navbar__links"
            onMouseLeave={() => setHoveredLink(null)}
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              const showIndicator =
                hoveredLink === link.id || (hoveredLink === null && isActive);

              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className={`navbar__link ${
                      isActive ? 'navbar__link--active' : ''
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                    onMouseEnter={() => setHoveredLink(link.id)}
                    onFocus={() => setHoveredLink(link.id)}
                    onBlur={() => setHoveredLink(null)}
                    onClick={(e) => handleLinkClick(e, link.id)}
                  >
                    {link.label}
                    {showIndicator && (
                      <motion.span
                        layoutId="navbar-underline"
                        className="navbar__underline"
                        transition={{
                          type: 'spring',
                          stiffness: 450,
                          damping: 34,
                        }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="navbar__actions">
          <Button
            href={info.resumeUrl}
            download={normalizePdfFileName(info.resumeFileName)}
            onClick={(event) =>
              handleResumeDownload({
                event,
                url: info.resumeUrl,
                fileName: info.resumeFileName,
              })
            }
            variant="primary"
            size="sm"
            className="navbar__desktop-cta"
            ariaLabel="Download Resume PDF"
          >
            <Download size={15} aria-hidden="true" />
            <span>Download Resume</span>
          </Button>

          <button
            type="button"
            className="navbar__toggle"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation-menu"
            aria-label={
              isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
          >
            {isMobileMenuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-navigation-menu"
            className="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile navigation">
              <ul className="mobile-menu__list">
                {NAV_LINKS.map((link) => {
                  const isActive = activeSection === link.id;
                  return (
                    <li key={link.id}>
                      <a
                        href={`#${link.id}`}
                        className={`mobile-menu__link ${
                          isActive ? 'mobile-menu__link--active' : ''
                        }`}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={(e) => handleLinkClick(e, link.id)}
                      >
                        <span>{link.label}</span>
                        <ChevronRight size={16} aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <Button
              href={info.resumeUrl}
              download={normalizePdfFileName(info.resumeFileName)}
              variant="primary"
              className="mobile-menu__cta"
              onClick={(event) => {
                setIsMobileMenuOpen(false);
                handleResumeDownload({
                  event,
                  url: info.resumeUrl,
                  fileName: info.resumeFileName,
                });
              }}
              ariaLabel="Download Resume PDF"
            >
              <Download size={16} aria-hidden="true" />
              <span>Download Resume</span>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
