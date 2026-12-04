import styles from './Card.module.css';

export function Card({ title, subtitle, footer, children, className = '', ...rest }) {
  return (
    <section className={`${styles.card} ${className}`.trim()} {...rest}>
      {(title || subtitle) && (
        <header className={styles.header}>
          {title && <h2 className={styles.title}>{title}</h2>}
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </header>
      )}
      <div className={styles.body}>{children}</div>
      {footer && <footer className={styles.footer}>{footer}</footer>}
    </section>
  );
}
