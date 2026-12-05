import styles from './Badge.module.css';

export function Badge({ children, variant = 'neutral', className = '', ...rest }) {
  const classes = [styles.badge, styles[variant] || styles.neutral, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  );
}
