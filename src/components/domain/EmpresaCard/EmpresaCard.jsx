import { MapPin } from 'lucide-react';
import placeholderAvatar from '../../../assets/images/placeholder-avatar.svg';
import { Card } from '../../ui';
import styles from './EmpresaCard.module.css';

export function EmpresaCard({ empresa, onSelect, actionSlot, className = '' }) {
  if (!empresa) return null;

  const avatarSrc = empresa.foto?.url || placeholderAvatar;

  function handleImageError(event) {
    if (event.currentTarget.src !== placeholderAvatar) {
      event.currentTarget.src = placeholderAvatar;
    }
  }

  function handleSelect() {
    onSelect?.(empresa);
  }

  return (
    <Card padding="none" className={`${styles.card} ${className}`.trim()}>
      <div
        role="button"
        tabIndex={0}
        onClick={handleSelect}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleSelect();
          }
        }}
        className={styles.clickableArea}
        aria-label={`Ver detalhes da empresa ${empresa.nome}`}
      >
        <div className={styles.avatarWrapper}>
          <img
            src={avatarSrc}
            alt={empresa.nome}
            onError={handleImageError}
            className={styles.avatar}
          />
        </div>

        <div className={styles.content}>
          <h3 className={styles.name}>{empresa.nome}</h3>
          <p className={styles.address}>
            <MapPin size={14} aria-hidden="true" className={styles.addressIcon} />
            <span className={styles.addressText}>
              {empresa.endereco || 'Endereço não informado'}
            </span>
          </p>
        </div>
      </div>

      {actionSlot && <div className={styles.actionSlot}>{actionSlot}</div>}
    </Card>
  );
}
