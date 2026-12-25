import { motion } from 'framer-motion';
import { Award, GraduationCap } from 'lucide-react';
import { EDUCATION_DATA } from '../data/portfolioData';
import SectionHeading from '../components/SectionHeading';
import '../styles/education.css';

/**
 * Education section using a modern dark vertical timeline.
 */
export default function Education({ education = EDUCATION_DATA }) {
  const list = Array.isArray(education) ? education : EDUCATION_DATA;

  return (
    <section
      id="education"
      className="section"
      aria-labelledby="education-heading"
    >
      <div className="container">
        <SectionHeading
          id="education-heading"
          eyebrow="Academic Background"
          title="Education"
          subtitle="Computer science engineering foundation combining core theory with hands-on software development."
          icon={GraduationCap}
        />

        <div className="education__timeline">
          <div className="education__line" aria-hidden="true" />

          {list.map((item, index) => (
            <motion.article
              key={item.id || item.institution || index}
              className="education__entry"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.45,
                delay: index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <span className="education__dot" aria-hidden="true" />

              <div className="education__card">
                <div className="education__header">
                  <div>
                    <p className="education__status">{item.status}</p>
                    <h3 className="education__institution">{item.institution}</h3>
                    <p className="education__degree">
                      {item.degree} — {item.branch}
                    </p>
                  </div>

                  <div className="education__cgpa">
                    <Award
                      size={15}
                      strokeWidth={1.85}
                      className="education__cgpa-icon"
                      aria-hidden="true"
                    />
                    <span>CGPA {item.cgpa}</span>
                  </div>
                </div>

                {item.highlights && item.highlights.length > 0 && (
                  <ul className="education__highlights">
                    {item.highlights.map((note, noteIndex) => (
                      <li key={noteIndex} className="education__highlight">
                        <span
                          className="education__highlight-marker"
                          aria-hidden="true"
                        />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
