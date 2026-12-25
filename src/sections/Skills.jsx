import { Code2 } from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/portfolioData';
import SectionHeading from '../components/SectionHeading';
import SkillCard from '../components/SkillCard';
import '../styles/skills.css';

/**
 * Technical Skills section with compact categorized groups and restrained styling.
 */
export default function Skills() {
  return (
    <section id="skills" className="section" aria-labelledby="skills-heading">
      <div className="container">
        <SectionHeading
          id="skills-heading"
          eyebrow="Technical Stack"
          title="Skills"
          subtitle="Core languages, frameworks, databases, and developer tools I work with."
          icon={Code2}
        />

        <div className="skills__groups">
          {SKILL_CATEGORIES.map((category, index) => (
            <SkillCard key={category.id} category={category} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
