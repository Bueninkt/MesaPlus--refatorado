import { Eye, MapPin, Trash2 } from 'lucide-react';
import placeholderAvatar from '../../../assets/images/placeholder-avatar.svg';
import { Button, Card } from '../../ui';
import styles from './EmpresaCard.module.css';

export function EmpresaCard({
  empresa,
  onSelect,
  onRemoveFavorite,
  isRemoving = false,
  actionSlot,
  className = '',
}) {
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

  function handleRemoveClick(event) {
    event.stopPropagation();
    onRemoveFavorite?.(empresa);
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

      {onRemoveFavorite ? (
        <div className={styles.footerActions}>
          <Button type="button" variant="outline" size="sm" onClick={handleSelect}>
            <Eye size={14} aria-hidden="true" />
            Ver detalhes
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={handleRemoveClick}
            isLoading={isRemoving}
          >
            <Trash2 size={14} aria-hidden="true" />
            Remover
          </Button>
        </div>
      ) : (
        actionSlot && <div className={styles.actionSlot}>{actionSlot}</div>
      )}
    </Card>
  );
}
