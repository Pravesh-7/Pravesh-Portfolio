import { useState } from 'react';
import { optimizeImageUrl } from '../utils/imageUrl';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Info, X } from 'lucide-react';
import { GithubIcon } from '../assets/icons/TechIcons';
import Button from './Button';

/**
 * Layered horizontal project showcase with large preview, hover image scaling, stack, and links.
 */
export default function ProjectCard({ project, index }) {
  const [placeholderNotice, setPlaceholderNotice] = useState(null);

  const hasGithub = Boolean(project.githubUrl && project.githubUrl.trim());
  const hasLiveDemo = Boolean(project.liveDemoUrl && project.liveDemoUrl.trim());
  const projectNumber = String(index + 1).padStart(2, '0');
  const isReversed = index % 2 === 1;

  const handleMissingLink = (linkType) => {
    setPlaceholderNotice(
      `${linkType} link placeholder — add the URL for "${project.title}" in src/data/portfolioData.js.`
    );
  };

  return (
    <motion.article
      className={`project-showcase ${isReversed ? 'project-showcase--reversed' : ''
        }`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: 0.5,
        delay: index * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="project-showcase__media-wrap">
        <div className="project-showcase__media-layer" aria-hidden="true" />
        <div className="project-showcase__media">
          <img
            src={optimizeImageUrl(project.image, 1200)}
            alt={project.imageAlt}
            className="project-showcase__image"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      <div className="project-showcase__content">
        <p className="project-showcase__meta">
          <span className="project-showcase__index">{projectNumber}</span>
          <span aria-hidden="true">/</span>
          <span>{project.category}</span>
        </p>

        <h3 className="project-showcase__title">{project.title}</h3>
        <p className="project-showcase__description">{project.description}</p>

        <ul
          className="project-showcase__tech"
          aria-label={`${project.title} technologies`}
        >
          {project.technologies.map((tech) => (
            <li key={tech} className="project-showcase__badge">
              {tech}
            </li>
          ))}
        </ul>

        <div className="project-showcase__actions">
          {hasGithub ? (
            <Button
              href={project.githubUrl}
              external
              variant="secondary"
              size="sm"
              ariaLabel={`View ${project.title} source code on GitHub`}
            >
              <GithubIcon size={15} />
              <span>GitHub</span>
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleMissingLink('GitHub repository')}
              ariaLabel={`GitHub repository placeholder for ${project.title}`}
            >
              <GithubIcon size={15} />
              <span>GitHub</span>
            </Button>
          )}

          {hasLiveDemo ? (
            <Button
              href={project.liveDemoUrl}
              external
              variant="primary"
              size="sm"
              ariaLabel={`Open ${project.title} live demo`}
            >
              <ExternalLink size={15} strokeWidth={1.85} aria-hidden="true" />
              <span>Live Demo</span>
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleMissingLink('Live demo')}
              ariaLabel={`Live demo placeholder for ${project.title}`}
            >
              <ExternalLink size={15} strokeWidth={1.85} aria-hidden="true" />
              <span>Live Demo</span>
            </Button>
          )}
        </div>

        <AnimatePresence>
          {placeholderNotice && (
            <motion.div
              className="project-showcase__notice"
              role="status"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <span className="project-showcase__notice-text">
                <Info
                  size={14}
                  strokeWidth={1.85}
                  className="project-showcase__notice-icon"
                  aria-hidden="true"
                />
                <span>{placeholderNotice}</span>
              </span>
              <button
                type="button"
                className="project-showcase__notice-close"
                onClick={() => setPlaceholderNotice(null)}
                aria-label="Dismiss placeholder notice"
              >
                <X size={14} strokeWidth={1.85} aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}
