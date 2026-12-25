import { motion } from 'framer-motion';

/**
 * Compact, restrained skill group block without progress bars or icon clutter.
 */
export default function SkillCard({ category, index }) {
  const categoryIndex = String(index + 1).padStart(2, '0');

  return (
    <motion.article
      className="skill-group"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.4,
        delay: index * 0.05,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="skill-group__header">
        <span className="skill-group__index">{categoryIndex}</span>
        <h3 className="skill-group__title">{category.title}</h3>
      </div>

      <p className="skill-group__description">{category.description}</p>

      <ul className="skill-group__list" aria-label={category.title}>
        {category.skills.map((skillName) => (
          <li key={skillName} className="skill-group__item">
            {skillName}
          </li>
        ))}
      </ul>
    </motion.article>
  );
}
