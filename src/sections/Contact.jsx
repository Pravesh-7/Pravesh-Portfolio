import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  ExternalLink,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { EmailIcon, GithubIcon, LinkedinIcon } from '../assets/icons/TechIcons';
import { CONTACT_DATA, PERSONAL_INFO } from '../data/portfolioData';
import { submitContactMessage } from '../services/portfolioApi';
import SectionHeading from '../components/SectionHeading';
import Button from '../components/Button';
import '../styles/contact.css';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  subject: '',
  message: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateForm(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.subject.trim()) {
    errors.subject = 'Subject is required.';
  } else if (values.subject.trim().length < 3) {
    errors.subject = 'Subject should be at least 3 characters.';
  }

  if (!values.message.trim()) {
    errors.message = 'Message is required.';
  } else if (values.message.trim().length < 10) {
    errors.message = 'Please enter at least 10 characters in your message.';
  }

  return errors;
}

/**
 * Dark atmospheric Contact section with social links, email info, and Supabase-backed contact form.
 */
export default function Contact({ contact = CONTACT_DATA, personalInfo = PERSONAL_INFO }) {
  const contactInfo = contact || CONTACT_DATA;
  const info = personalInfo || PERSONAL_INFO;
  const socials = info.socials || PERSONAL_INFO.socials;
  const emailAddress = info.emailPlaceholder || PERSONAL_INFO.emailPlaceholder;

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextData = { ...formData, [name]: value };
    setFormData(nextData);

    if (touched[name]) {
      const nextErrors = validateForm(nextData);
      setErrors((prev) => ({ ...prev, [name]: nextErrors[name] }));
    }

    if (status === 'success' || status === 'error') {
      setStatus('idle');
      setStatusMessage('');
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldErrors = validateForm(formData);
    setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateForm(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setTouched({
        fullName: true,
        email: true,
        subject: true,
        message: true,
      });
      setStatus('error');
      setStatusMessage('Please fix the highlighted fields before submitting.');
      return;
    }

    setErrors({});
    setStatus('loading');
    setStatusMessage('');

    try {
      const response = await submitContactMessage({
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });

      setStatus('success');
      setStatusMessage(
        response?.message ||
          `Thank you! Your message "${formData.subject.trim()}" has been received.`
      );
      setFormData(INITIAL_FORM);
      setTouched({});
    } catch (error) {
      setStatus('error');
      setStatusMessage(
        error?.message ||
          'Unable to send your message right now. Please try emailing directly or try again shortly.'
      );
    }
  };

  return (
    <section
      id="contact"
      className="section contact"
      aria-labelledby="contact-heading"
    >
      <div className="contact__backdrop" aria-hidden="true">
        <div className="ambient-glow ambient-glow--alt contact__glow-blue" />
        <div className="ambient-glow ambient-glow--slow contact__glow-teal" />
      </div>

      <div className="container contact__inner">
        <SectionHeading
          id="contact-heading"
          eyebrow={contactInfo.eyebrow}
          title={contactInfo.heading}
          icon={Mail}
        />

        <div className="contact__grid">
          <motion.div
            className="contact__info"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="contact__invitation">{contactInfo.invitation}</p>

            <div className="contact__channels">
              <a
                href={socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="contact__channel contact__channel--interactive"
              >
                <span className="contact__channel-icon" aria-hidden="true">
                  <GithubIcon size={17} />
                </span>
                <div className="contact__channel-meta">
                  <span className="contact__channel-label">GitHub</span>
                  <p className="contact__channel-value">
                    github.com/Pravesh-7
                  </p>
                </div>
                <ExternalLink
                  size={15}
                  strokeWidth={1.85}
                  className="contact__channel-arrow"
                  aria-hidden="true"
                />
              </a>

              <a
                href={socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="contact__channel contact__channel--interactive"
              >
                <span className="contact__channel-icon" aria-hidden="true">
                  <LinkedinIcon size={17} />
                </span>
                <div className="contact__channel-meta">
                  <span className="contact__channel-label">LinkedIn</span>
                  <p className="contact__channel-value">
                    linkedin.com/in/praveshyadav7
                  </p>
                </div>
                <ExternalLink
                  size={15}
                  strokeWidth={1.85}
                  className="contact__channel-arrow"
                  aria-hidden="true"
                />
              </a>

              <a
                href={`mailto:${emailAddress}`}
                className="contact__channel contact__channel--interactive"
                aria-label={`Send email to ${emailAddress}`}
              >
                <span className="contact__channel-icon" aria-hidden="true">
                  <EmailIcon size={17} />
                </span>
                <div className="contact__channel-meta">
                  <span className="contact__channel-label">
                    <span>Email</span>
                    {info.emailIsPlaceholder && (
                      <span className="contact__placeholder-tag">
                        Placeholder
                      </span>
                    )}
                  </span>
                  <p className="contact__channel-value">{emailAddress}</p>
                </div>
                <ExternalLink
                  size={15}
                  strokeWidth={1.85}
                  className="contact__channel-arrow"
                  aria-hidden="true"
                />
              </a>
            </div>

            <div className="contact__future-note">
              <Database
                size={16}
                strokeWidth={1.85}
                className="contact__future-icon"
                aria-hidden="true"
              />
              <p>{contactInfo.futureIntegrationNote}</p>
            </div>
          </motion.div>

          <motion.form
            className="contact-form"
            onSubmit={handleSubmit}
            noValidate
            aria-labelledby="contact-form-title"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="contact-form__accent-bar" aria-hidden="true" />

            <div className="contact-form__header">
              <h3 id="contact-form-title" className="contact-form__title">
                Send a Message
              </h3>
              <span className="contact-form__mode-pill">
                Direct Inbox
              </span>
            </div>

            <AnimatePresence mode="wait">
              {status === 'success' && (
                <motion.div
                  key="success-alert"
                  className="contact-form__alert contact-form__alert--success"
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <CheckCircle2
                    size={18}
                    strokeWidth={1.85}
                    style={{ flexShrink: 0, marginTop: '2px' }}
                    aria-hidden="true"
                  />
                  <span>{statusMessage}</span>
                </motion.div>
              )}

              {status === 'error' && statusMessage && (
                <motion.div
                  key="error-alert"
                  className="contact-form__alert contact-form__alert--error"
                  role="alert"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <AlertCircle
                    size={18}
                    strokeWidth={1.85}
                    style={{ flexShrink: 0, marginTop: '2px' }}
                    aria-hidden="true"
                  />
                  <span>{statusMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="contact-form__row">
              <div className="contact-form__field">
                <label htmlFor="fullName" className="contact-form__label">
                  Full Name
                  <span className="contact-form__required" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-required="true"
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={
                    errors.fullName ? 'fullName-error' : undefined
                  }
                  className={`contact-form__input ${
                    errors.fullName ? 'contact-form__input--error' : ''
                  }`}
                />
                {errors.fullName && (
                  <span id="fullName-error" className="contact-form__error">
                    {errors.fullName}
                  </span>
                )}
              </div>

              <div className="contact-form__field">
                <label htmlFor="email" className="contact-form__label">
                  Email Address
                  <span className="contact-form__required" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-required="true"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  className={`contact-form__input ${
                    errors.email ? 'contact-form__input--error' : ''
                  }`}
                />
                {errors.email && (
                  <span id="email-error" className="contact-form__error">
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            <div className="contact-form__field">
              <label htmlFor="subject" className="contact-form__label">
                Subject
                <span className="contact-form__required" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                placeholder="Project collaboration, role inquiry, or question"
                value={formData.subject}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-required="true"
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? 'subject-error' : undefined}
                className={`contact-form__input ${
                  errors.subject ? 'contact-form__input--error' : ''
                }`}
              />
              {errors.subject && (
                <span id="subject-error" className="contact-form__error">
                  {errors.subject}
                </span>
              )}
            </div>

            <div className="contact-form__field">
              <label htmlFor="message" className="contact-form__label">
                Message
                <span className="contact-form__required" aria-hidden="true">
                  *
                </span>
              </label>
              <textarea
                id="message"
                name="message"
                placeholder="Write your message here (minimum 10 characters)..."
                value={formData.message}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-required="true"
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'message-error' : undefined}
                className={`contact-form__textarea ${
                  errors.message ? 'contact-form__textarea--error' : ''
                }`}
              />
              {errors.message && (
                <span id="message-error" className="contact-form__error">
                  {errors.message}
                </span>
              )}
            </div>

            <div className="contact-form__actions">
              <Button
                type="submit"
                variant="primary"
                disabled={status === 'loading'}
                className="contact-form__submit"
              >
                {status === 'loading' ? (
                  <>
                    <Loader2
                      size={16}
                      strokeWidth={1.85}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    <span>Sending Message...</span>
                  </>
                ) : (
                  <>
                    <Send size={15} strokeWidth={1.85} aria-hidden="true" />
                    <span>Submit Message</span>
                  </>
                )}
              </Button>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
