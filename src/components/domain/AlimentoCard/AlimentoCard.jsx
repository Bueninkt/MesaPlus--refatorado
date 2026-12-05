import { Calendar, Eye, Package, Scale, Store, Trash2 } from 'lucide-react';
import placeholderAlimento from '../../../assets/images/placeholder-alimento.svg';
import { formatDateBR, formatPeso, formatStatus } from '../../../utils/formatters';
import { Badge, Button, Card } from '../../ui';
import styles from './AlimentoCard.module.css';

export function getAlimentoStatusVariant(status) {
  switch (status) {
    case 'disponivel':
      return 'success';
    case 'esgotado':
      return 'warning';
    case 'vencido':
      return 'danger';
    case 'inativo':
    default:
      return 'neutral';
  }
}

export function AlimentoCard({
  alimento,
  variant = 'empresa',
  onSelect,
  onDelete,
  footerSlot,
}) {
  if (!alimento) return null;

  const imageSrc = alimento.imagem?.url || placeholderAlimento;

  function handleImageError(event) {
    if (event.currentTarget.src !== placeholderAlimento) {
      event.currentTarget.src = placeholderAlimento;
    }
  }

  function handleCardClick() {
    onSelect?.(alimento);
  }

  function handleDeleteClick(event) {
    event.stopPropagation();
    onDelete?.(alimento);
  }

  return (
    <Card padding="none" className={styles.card}>
      <div
        role="button"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleCardClick();
          }
        }}
        className={styles.clickableArea}
        aria-label={`Abrir detalhes de ${alimento.nome}`}
      >
        <div className={styles.imageWrapper}>
          <img
            src={imageSrc}
            alt={alimento.nome}
            onError={handleImageError}
            className={styles.image}
          />
          <div className={styles.statusOverlay}>
            <Badge variant={getAlimentoStatusVariant(alimento.status)}>
              {formatStatus(alimento.status)}
            </Badge>
          </div>
        </div>

        <div className={styles.content}>
          <div className={styles.titleBlock}>
            <h3 className={styles.title}>{alimento.nome}</h3>
            {variant === 'catalogo' && alimento.empresa?.nome && (
              <p className={styles.companyName}>
                <Store size={14} aria-hidden="true" />
                <span>{alimento.empresa.nome}</span>
              </p>
            )}
          </div>

          {Array.isArray(alimento.categorias) && alimento.categorias.length > 0 && (
            <div className={styles.categories}>
              {alimento.categorias.map((cat) => (
                <Badge key={cat.id} variant="neutral">
                  {cat.nome}
                </Badge>
              ))}
            </div>
          )}

          <dl className={styles.metaList}>
            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>
                <Calendar size={14} aria-hidden="true" />
                <span>Validade</span>
              </dt>
              <dd className={styles.metaValue}>{formatDateBR(alimento.dataValidade)}</dd>
            </div>

            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>
                <Scale size={14} aria-hidden="true" />
                <span>Peso</span>
              </dt>
              <dd className={styles.metaValue}>
                {formatPeso(alimento.peso, alimento.tipoPeso)}
              </dd>
            </div>

            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>
                <Package size={14} aria-hidden="true" />
                <span>{variant === 'catalogo' ? 'Disponível' : 'Quantidade'}</span>
              </dt>
              <dd className={styles.metaValue}>{alimento.quantidade} un.</dd>
            </div>
          </dl>
        </div>
      </div>

      {variant === 'empresa' && (
        <div className={styles.footer}>
          <Button type="button" variant="outline" size="sm" onClick={handleCardClick}>
            <Eye size={14} aria-hidden="true" />
            Detalhes / Editar
          </Button>
          {onDelete && (
            <Button type="button" variant="danger" size="sm" onClick={handleDeleteClick}>
              <Trash2 size={14} aria-hidden="true" />
              Excluir
            </Button>
          )}
        </div>
      )}

      {variant !== 'empresa' && footerSlot && (
        <div className={styles.footer}>{footerSlot}</div>
      )}
    </Card>
  );
}
