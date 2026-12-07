import styles from './Badge.module.css';

const VARIANT_MAP = {
  success: 'disponivel',
  disponivel: 'disponivel',
  warning: 'alerta',
  alerta: 'alerta',
  venceEmBreve: 'alerta',
  esgotado: 'esgotado',
  danger: 'vencido',
  vencido: 'vencido',
  cancelado: 'vencido',
  info: 'reservado',
  reservado: 'reservado',
  sky: 'reservado',
  mint: 'disponivel',
  amber: 'alerta',
  overlayLight: 'overlayLight',
  neutral: 'neutral',
  inativo: 'neutral',
};

export function Badge({
  children,
  variant = 'neutral',
  solid = false,
  className = '',
  ...rest
}) {
  const mapped = VARIANT_MAP[variant] || 'neutral';
  const variantClass = solid && styles[`${mapped}Solid`] ? styles[`${mapped}Solid`] : styles[mapped];

  const classes = [styles.badge, variantClass || styles.neutral, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  );
}
