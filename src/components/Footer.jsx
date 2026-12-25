import { ArrowUp } from 'lucide-react';
import { EmailIcon, GithubIcon, LinkedinIcon } from '../assets/icons/TechIcons';
import { PERSONAL_INFO } from '../data/portfolioData';
import '../styles/footer.css';

const CURRENT_YEAR = new Date().getFullYear();

const FOOTER_QUICK_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

/**
 * Editorial dark footer with identity statement, quick links, social links, and back-to-top control.
 */
export default function Footer({ onNavigate, onOpenAdmin, personalInfo = PERSONAL_INFO }) {
  const info = personalInfo || PERSONAL_INFO;
  const socials = info.socials || PERSONAL_INFO.socials;
  const emailAddress = info.emailPlaceholder || PERSONAL_INFO.emailPlaceholder;

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (event, sectionId) => {
    event.preventDefault();
    if (onNavigate) {
      onNavigate(sectionId);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__identity">
            <p className="footer__brand">{info.name}</p>
            <p className="footer__tagline">{info.footerTagline}</p>
            <p className="footer__description">
              {info.footerDescription}
            </p>
          </div>

          <div className="footer__links-group">
            <nav aria-label="Footer navigation">
              <p className="footer__column-label">Quick Links</p>
              <ul className="footer__nav">
                {FOOTER_QUICK_LINKS.map((link) => (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      className="footer__nav-link"
                      onClick={(e) => handleNavClick(e, link.id)}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="footer__social-block">
              <p className="footer__column-label">Connect</p>
              <div className="footer__socials">
                <a
                  href={socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__social"
                  aria-label="GitHub profile"
                >
                  <GithubIcon size={17} />
                  <span>GitHub</span>
                </a>
                <a
                  href={socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__social"
                  aria-label="LinkedIn profile"
                >
                  <LinkedinIcon size={17} />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={`mailto:${emailAddress}`}
                  className="footer__social"
                  aria-label={`Send email to ${emailAddress}`}
                  title={emailAddress}
                >
                  <EmailIcon size={17} />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">
            &copy; {CURRENT_YEAR} {info.name}. All rights reserved.
          </p>

          <div className="footer__bottom-right">
            <p className="footer__credit">
              Designed and developed by {info.name}.
            </p>
            <a
              href="/admin"
              className="footer__nav-link"
              onClick={(event) => {
                if (onOpenAdmin) {
                  event.preventDefault();
                  onOpenAdmin();
                }
              }}
            >
              Admin
            </a>
            <button
              type="button"
              className="footer__back-to-top"
              onClick={handleBackToTop}
              aria-label="Scroll back to top"
            >
              <ArrowUp size={14} strokeWidth={1.9} aria-hidden="true" />
              <span>Top</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
