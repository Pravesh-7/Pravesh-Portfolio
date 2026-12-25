import { motion } from 'framer-motion';

/**
 * Reusable section heading with subtle entrance reveal.
 */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  icon: Icon,
  id,
}) {
  const classes = [
    'section-heading',
    align === 'center' ? 'section-heading--center' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.header
      className={classes}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {eyebrow && (
        <span className="section-heading__eyebrow">
          {Icon && <Icon size={15} strokeWidth={1.85} aria-hidden="true" />}
          <span>{eyebrow}</span>
        </span>
      )}
      <h2 id={id} className="section-heading__title">
        {title}
      </h2>
      {subtitle && <p className="section-heading__subtitle">{subtitle}</p>}
    </motion.header>
  );
}
