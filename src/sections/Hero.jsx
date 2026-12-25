import { motion } from 'framer-motion';
import { ArrowRight, Download, MapPin } from 'lucide-react';
import { EmailIcon, GithubIcon, LinkedinIcon } from '../assets/icons/TechIcons';
import { PERSONAL_INFO } from '../data/portfolioData';
import { optimizeImageUrl } from '../utils/imageUrl';
import { handleResumeDownload, normalizePdfFileName } from '../utils/resumeDownload';
import Button from '../components/Button';
import '../styles/hero.css';

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const fadeItem = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
  },
};

/**
 * Dark immersive hero section with atmospheric purple/blue/teal backdrop and layered developer composition.
 */
export default function Hero({ onNavigate, personalInfo = PERSONAL_INFO }) {
  const info = personalInfo || PERSONAL_INFO;
  const socials = info.socials || PERSONAL_INFO.socials;
  const emailAddress = info.emailPlaceholder || PERSONAL_INFO.emailPlaceholder;
  const handleProjectsClick = (event) => {
    event.preventDefault();
    if (onNavigate) {
      onNavigate('projects');
    } else {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="hero" aria-labelledby="hero-heading">
      <div className="hero__backdrop" aria-hidden="true">
        <div className="hero__grid-lines" />
        <div className="ambient-glow ambient-glow--slow hero__glow-purple" />
        <div className="ambient-glow ambient-glow--alt hero__glow-blue" />
        <div className="ambient-glow ambient-glow--slow hero__glow-teal" />
      </div>

      <div className="container hero__layout">
        <motion.div
          className="hero__content"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeItem} className="hero__role-pill">
            <span className="hero__role-bar" aria-hidden="true" />
            <span>{info.roleTitle}</span>
          </motion.div>

          <motion.h1 id="hero-heading" variants={fadeItem} className="hero__title">
            Hi, I&apos;m{' '}
            <span className="hero__title-accent">{info.name}</span>.
          </motion.h1>

          <motion.p variants={fadeItem} className="hero__subtitle">
            {info.roleSubtitle}
          </motion.p>

          <motion.p variants={fadeItem} className="hero__intro">
            {info.heroIntroduction}
          </motion.p>

          <motion.div variants={fadeItem} className="hero__cta-group">
            <Button
              href="#projects"
              variant="primary"
              onClick={handleProjectsClick}
              ariaLabel="Scroll to Featured Projects section"
            >
              <span>View Projects</span>
              <ArrowRight size={16} strokeWidth={1.9} aria-hidden="true" />
            </Button>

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
              variant="secondary"
              ariaLabel="Download Resume PDF"
            >
              <Download size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>Download Resume</span>
            </Button>
          </motion.div>

          <motion.div variants={fadeItem} className="hero__socials">
            <a
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hero__social-link"
              aria-label="Pravesh Yadav on GitHub"
            >
              <GithubIcon size={16} />
              <span>GitHub</span>
            </a>
            <span className="hero__social-sep" aria-hidden="true">
              /
            </span>
            <a
              href={socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hero__social-link"
              aria-label="Pravesh Yadav on LinkedIn"
            >
              <LinkedinIcon size={16} />
              <span>LinkedIn</span>
            </a>
            <span className="hero__social-sep" aria-hidden="true">
              /
            </span>
            <a
              href={`mailto:${emailAddress}`}
              className="hero__social-link"
              aria-label={`Email ${info.name} at ${emailAddress}`}
            >
              <EmailIcon size={16} />
              <span>Email</span>
            </a>
          </motion.div>
        </motion.div>

        <motion.aside
          className="hero__visual"
          aria-label="Developer profile summary"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero__layered-stack">
            <div className="hero__back-layer" aria-hidden="true" />
            <div className="hero__profile-card">
              <div className="hero__profile-image-wrap">
                <img
                  src={optimizeImageUrl(info.profileImage, 760)}
                  alt={`Portrait of ${info.name}`}
                  className="hero__profile-image"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                />
              </div>

              <div className="hero__profile-meta">
                <p className="hero__profile-name">{info.name}</p>
                <p className="hero__profile-degree">
                  B.Tech • Computer Science Engineering
                </p>
                <p className="hero__profile-location">
                  <MapPin size={14} strokeWidth={1.85} aria-hidden="true" />
                  <span>{info.location}</span>
                </p>
              </div>
            </div>
          </div>
        </motion.aside>
      </div>
    </section>
  );
}
