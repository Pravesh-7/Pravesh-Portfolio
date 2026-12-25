import { motion } from 'framer-motion';
import { UserRound } from 'lucide-react';
import { ABOUT_DATA } from '../data/portfolioData';
import SectionHeading from '../components/SectionHeading';
import '../styles/about.css';

/**
 * Dark split-layout About section with bold typographic lead and hairline-divided specifications.
 */
export default function About({ about = ABOUT_DATA }) {
  const data = about || ABOUT_DATA;
  return (
    <section
      id="about"
      className="section section--charcoal"
      aria-labelledby="about-heading"
    >
      <div className="container">
        <SectionHeading
          id="about-heading"
          eyebrow={data.eyebrow}
          title={data.heading}
          icon={UserRound}
        />

        <div className="about__split">
          <motion.div
            className="about__narrative"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="about__lead">{data.leadStatement}</p>
            {(data.paragraphs || []).map((paragraph, index) => (
              <p key={index} className="about__paragraph">
                {paragraph}
              </p>
            ))}
          </motion.div>

          <motion.dl
            className="about__specs"
            aria-label="Academic and technical summary"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            {(data.highlights || []).map((item, idx) => (
              <div key={item.id || idx} className="about__spec-row">
                <dt className="about__spec-label">{item.label}</dt>
                <dd className="about__spec-value">{item.value}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
    </section>
  );
}
