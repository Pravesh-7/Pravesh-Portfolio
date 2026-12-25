import { motion } from 'framer-motion';

/**
 * Reusable interactive button or link styled with Midnight Tech tokens.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  download,
  external = false,
  type = 'button',
  disabled = false,
  className = '',
  onClick,
  ariaLabel,
  ...rest
}) {
  const classes = [
    'btn',
    `btn--${variant}`,
    size === 'sm' ? 'btn--sm' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (href) {
    return (
      <motion.a
        href={href}
        download={download}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className={classes}
        onClick={onClick}
        aria-label={ariaLabel}
        whileTap={disabled ? undefined : { scale: 0.99 }}
        transition={{ duration: 0.12 }}
        {...rest}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      className={classes}
      onClick={onClick}
      aria-label={ariaLabel}
      whileTap={disabled ? undefined : { scale: 0.99 }}
      transition={{ duration: 0.12 }}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
