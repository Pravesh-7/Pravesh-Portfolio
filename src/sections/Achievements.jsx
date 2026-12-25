import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { ACHIEVEMENTS_DATA } from '../data/portfolioData';
import SectionHeading from '../components/SectionHeading';
import '../styles/achievements.css';

/**
 * Achievements section highlighting verified competition recognition.
 */
export default function Achievements({ achievements = ACHIEVEMENTS_DATA }) {
  const list = Array.isArray(achievements) ? achievements : ACHIEVEMENTS_DATA;

  return (
    <section
      id="achievements"
      className="section section--charcoal"
      aria-labelledby="achievements-heading"
    >
      <div className="container">
        <SectionHeading
          id="achievements-heading"
          eyebrow="Recognition"
          title="Achievements"
          subtitle="Verified competitive engineering accomplishment."
          icon={Trophy}
        />

        <ol className="achievements__list">
          {list.map((item, index) => {
            const numberLabel = String(index + 1).padStart(2, '0');

            return (
              <motion.li
                key={item.id || item.title || index}
                className="achievement-row"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="achievement-row__index-col">
                  <span className="achievement-row__number">{numberLabel}</span>
                  <span className="achievement-row__icon-box" aria-hidden="true">
                    <Trophy size={18} strokeWidth={1.85} />
                  </span>
                </div>

                <div className="achievement-row__body">
                  <p className="achievement-row__context">{item.context}</p>
                  <h3 className="achievement-row__title">{item.title}</h3>
                  <p className="achievement-row__result">{item.result}</p>
                </div>

                <div className="achievement-row__metric">
                  <span className="achievement-row__metric-value">
                    {item.metric}
                  </span>
                  <span className="achievement-row__metric-label">
                    {item.metricLabel}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
