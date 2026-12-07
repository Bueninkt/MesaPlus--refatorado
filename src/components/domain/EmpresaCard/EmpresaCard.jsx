import { ArrowRight, Heart, MapPin, Trash2 } from 'lucide-react';
import { Button, SafeImage } from '../../ui';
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

  const isFavoriteCard = Boolean(onRemoveFavorite);

  function handleSelect() {
    onSelect?.(empresa);
  }

  function handleRemoveClick(event) {
    event.stopPropagation();
    onRemoveFavorite?.(empresa);
  }

  return (
    <article
      className={[
        styles.card,
        isFavoriteCard ? styles.cardFavorite : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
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
        aria-label={`Ver doações da empresa ${empresa.nome}`}
      >
        <div className={styles.topRow}>
          <div className={isFavoriteCard ? styles.avatarWrapFavorite : styles.avatarWrapper}>
            <SafeImage
              src={empresa.foto?.url}
              alt={empresa.nome}
              fallbackType="avatar"
              className={styles.avatar}
            />
          </div>

          <div className={styles.content}>
            <h3 className={styles.name}>{empresa.nome}</h3>
            <p className={styles.address}>
              <MapPin size={13} aria-hidden="true" className={styles.addressIcon} />
              <span className={styles.addressText}>
                {empresa.endereco || 'Endereço não informado'}
              </span>
            </p>
          </div>

          <span className={styles.heartBadge} aria-hidden="true">
            <Heart
              size={15}
              fill={isFavoriteCard ? 'currentColor' : 'none'}
            />
          </span>
        </div>

        {!isFavoriteCard && (
          <div className={styles.ctaRow}>
            <span className={styles.viewDonationsLink}>
              <span>Ver doações</span>
              <ArrowRight size={14} aria-hidden="true" />
            </span>
          </div>
        )}
      </div>

      {isFavoriteCard ? (
        <div className={styles.footerActions}>
          <button type="button" onClick={handleSelect} className={styles.viewLinkButton}>
            <span>Ver doações</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>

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
    </article>
  );
}
