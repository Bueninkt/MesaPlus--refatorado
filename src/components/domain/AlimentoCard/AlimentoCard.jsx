import { Calendar, Clock, Eye, Package, Scale, Store, Trash2 } from 'lucide-react';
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
    case 'reservado':
      return 'info';
    case 'inativo':
    default:
      return 'neutral';
  }
}

export function AlimentoCard({
  alimento,
  pedido = null,
  variant = 'empresa',
  onSelect,
  onDelete,
  onCancel,
  isCanceling = false,
  footerSlot,
}) {
  const targetAlimento = alimento || pedido?.alimento;
  if (!targetAlimento) return null;

  const isPedido = variant === 'pedido';
  const imageSrc = targetAlimento.imagem?.url || placeholderAlimento;

  const badgeStatus = isPedido ? pedido?.status || 'reservado' : targetAlimento.status;
  const badgeVariant = isPedido ? 'info' : getAlimentoStatusVariant(targetAlimento.status);

  function handleImageError(event) {
    if (event.currentTarget.src !== placeholderAlimento) {
      event.currentTarget.src = placeholderAlimento;
    }
  }

  function handleCardClick() {
    onSelect?.(isPedido && pedido ? pedido : targetAlimento);
  }

  function handleDeleteClick(event) {
    event.stopPropagation();
    onDelete?.(targetAlimento);
  }

  function handleCancelClick(event) {
    event.stopPropagation();
    onCancel?.(pedido || targetAlimento);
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
        aria-label={`Abrir detalhes de ${targetAlimento.nome}`}
      >
        <div className={styles.imageWrapper}>
          <img
            src={imageSrc}
            alt={targetAlimento.nome}
            onError={handleImageError}
            className={styles.image}
          />
          <div className={styles.statusOverlay}>
            <Badge variant={badgeVariant}>{formatStatus(badgeStatus)}</Badge>
          </div>
        </div>

        <div className={styles.content}>
          <div className={styles.titleBlock}>
            <h3 className={styles.title}>{targetAlimento.nome}</h3>
            {(variant === 'catalogo' || isPedido) && targetAlimento.empresa?.nome && (
              <p className={styles.companyName}>
                <Store size={14} aria-hidden="true" />
                <span>{targetAlimento.empresa.nome}</span>
              </p>
            )}
          </div>

          {Array.isArray(targetAlimento.categorias) && targetAlimento.categorias.length > 0 && (
            <div className={styles.categories}>
              {targetAlimento.categorias.map((cat) => (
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
              <dd className={styles.metaValue}>{formatDateBR(targetAlimento.dataValidade)}</dd>
            </div>

            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>
                <Scale size={14} aria-hidden="true" />
                <span>Peso</span>
              </dt>
              <dd className={styles.metaValue}>
                {formatPeso(targetAlimento.peso, targetAlimento.tipoPeso)}
              </dd>
            </div>

            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>
                <Package size={14} aria-hidden="true" />
                <span>
                  {isPedido
                    ? 'Reservado'
                    : variant === 'catalogo'
                      ? 'Disponível'
                      : 'Quantidade'}
                </span>
              </dt>
              <dd className={styles.metaValue}>
                {isPedido ? pedido?.quantidade ?? targetAlimento.quantidade : targetAlimento.quantidade}{' '}
                un.
              </dd>
            </div>

            {isPedido && pedido?.createdAt && (
              <div className={styles.metaItem}>
                <dt className={styles.metaLabel}>
                  <Clock size={14} aria-hidden="true" />
                  <span>Pedido em</span>
                </dt>
                <dd className={styles.metaValue}>{formatDateBR(pedido.createdAt)}</dd>
              </div>
            )}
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

      {isPedido && (
        <div className={styles.footer}>
          <Button type="button" variant="outline" size="sm" onClick={handleCardClick}>
            <Eye size={14} aria-hidden="true" />
            Detalhes
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleCancelClick}
              disabled={isCanceling}
            >
              <Trash2 size={14} aria-hidden="true" />
              Cancelar reserva
            </Button>
          )}
        </div>
      )}

      {variant !== 'empresa' && !isPedido && footerSlot && (
        <div className={styles.footer}>{footerSlot}</div>
      )}
    </Card>
  );
}
