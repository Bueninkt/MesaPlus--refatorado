import styles from './Card.module.css';

export function Card({
  title,
  subtitle,
  headerBadge,
  footer,
  variant = 'default',
  padding = 'md',
  interactive = false,
  children,
  className = '',
  ...rest
}) {
  const paddingClass =
    padding === 'none'
      ? styles.padNone
      : padding === 'sm'
        ? styles.padSm
        : padding === 'lg'
          ? styles.padLg
          : styles.padMd;

  const classes = [
    styles.card,
    styles[variant] || styles.default,
    paddingClass,
    interactive || variant === 'interactive' ? styles.interactive : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={classes} {...rest}>
      {(headerBadge || title || subtitle) && (
        <header className={styles.header}>
          {headerBadge && <div className={styles.badgeWrap}>{headerBadge}</div>}
          {title && <h2 className={styles.title}>{title}</h2>}
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </header>
      )}
      <div className={styles.body}>{children}</div>
      {footer && <footer className={styles.footer}>{footer}</footer>}
    </section>
  );
}

export function CardContent({ children, className = '', ...rest }) {
  return (
    <div className={`${styles.body} ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}
