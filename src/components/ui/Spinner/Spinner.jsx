import styles from './Spinner.module.css';

export function Spinner({ size = 'md', label = 'Carregando...', className = '' }) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`${styles.spinner} ${styles[size] || styles.md} ${className}`.trim()}
    >
      <span className="sr-only">{label}</span>
    </span>
  );
}
