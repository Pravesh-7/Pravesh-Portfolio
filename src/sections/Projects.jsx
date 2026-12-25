import { FolderGit2 } from 'lucide-react';
import { PROJECTS_DATA } from '../data/portfolioData';
import SectionHeading from '../components/SectionHeading';
import ProjectCard from '../components/ProjectCard';
import '../styles/projects.css';

/**
 * Featured Projects section rendering layered horizontal application showcases.
 */
export default function Projects({ projects = PROJECTS_DATA }) {
  const list = Array.isArray(projects) ? projects : PROJECTS_DATA;

  return (
    <section
      id="projects"
      className="section section--charcoal"
      aria-labelledby="projects-heading"
    >
      <div className="container">
        <SectionHeading
          id="projects-heading"
          eyebrow="Selected Work"
          title="Featured Projects"
          subtitle="Full-stack systems and interactive applications built with attention to architecture, usability, and clean code."
          icon={FolderGit2}
        />

        <div className="projects__showcases">
          {list.map((project, index) => (
            <ProjectCard key={project.id || project.title || index} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
