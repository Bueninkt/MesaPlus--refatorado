import { Calendar, Clock, Edit3, Package, Scale, Store, Trash2 } from 'lucide-react';
import { formatDateBR, formatPeso, formatStatus } from '../../../utils/formatters';
import { Badge, Button, SafeImage } from '../../ui';
import styles from './AlimentoCard.module.css';

export function getAlimentoStatusVariant(status) {
  switch (status) {
    case 'disponivel':
      return 'disponivel';
    case 'esgotado':
      return 'esgotado';
    case 'vencido':
      return 'vencido';
    case 'reservado':
      return 'reservado';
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
  const isEmpresa = variant === 'empresa';

  const badgeStatus = isPedido ? pedido?.status || 'reservado' : targetAlimento.status;
  const badgeVariant = isPedido ? 'reservado' : getAlimentoStatusVariant(targetAlimento.status);

  const primaryCategory =
    Array.isArray(targetAlimento.categorias) && targetAlimento.categorias.length > 0
      ? targetAlimento.categorias[0]
      : null;
  const extraCategoriesCount =
    Array.isArray(targetAlimento.categorias) && targetAlimento.categorias.length > 1
      ? targetAlimento.categorias.length - 1
      : 0;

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

  /* ---------------- Variante Horizontal para Meus Pedidos (64×64px thumb) ---------------- */
  if (isPedido) {
    return (
      <article className={styles.pedidoCard}>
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
          className={styles.pedidoClickable}
          aria-label={`Abrir detalhes da reserva de ${targetAlimento.nome}`}
        >
          <div className={styles.pedidoThumbWrap}>
            <SafeImage
              src={targetAlimento.imagem?.url}
              alt={targetAlimento.nome}
              fallbackType="alimento"
              className={styles.pedidoThumb}
            />
          </div>

          <div className={styles.pedidoInfo}>
            <div className={styles.pedidoTopRow}>
              <Badge variant="reservado">{formatStatus(badgeStatus)}</Badge>
              {pedido?.createdAt && (
                <span className={styles.pedidoDate}>
                  <Clock size={12} aria-hidden="true" />
                  {formatDateBR(pedido.createdAt)}
                </span>
              )}
            </div>

            <h3 className={styles.pedidoTitle}>{targetAlimento.nome}</h3>

            {targetAlimento.empresa?.nome && (
              <p className={styles.companyName}>
                <Store size={13} aria-hidden="true" />
                <span>{targetAlimento.empresa.nome}</span>
              </p>
            )}

            <div className={styles.pedidoMetaPills}>
              <span>
                <Package size={13} aria-hidden="true" />
                <strong>{pedido?.quantidade ?? targetAlimento.quantidade} un.</strong> reservadas
              </span>
              <span>
                <Scale size={13} aria-hidden="true" />
                {formatPeso(targetAlimento.peso, targetAlimento.tipoPeso)}
              </span>
              <span>
                <Calendar size={13} aria-hidden="true" />
                Val. {formatDateBR(targetAlimento.dataValidade)}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.pedidoActions}>
          <Button type="button" variant="secondary" size="sm" onClick={handleCardClick}>
            Detalhes
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleCancelClick}
              isLoading={isCanceling}
            >
              <Trash2 size={14} aria-hidden="true" />
              Cancelar
            </Button>
          )}
        </div>
      </article>
    );
  }

  /* ---------------- Variante Vertical (Catálogo 176px / Gestão Empresa 160px) ---------------- */
  return (
    <article className={styles.card}>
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
        <div
          className={`${styles.imageWrapper} ${isEmpresa ? styles.imageEmpresa : styles.imageCatalogo}`}
        >
          <SafeImage
            src={targetAlimento.imagem?.url}
            alt={targetAlimento.nome}
            fallbackType="alimento"
            className={styles.image}
          />

          <div className={styles.overlayTop}>
            <div className={styles.overlayLeft}>
              {primaryCategory && (
                <Badge variant="overlayLight">
                  {primaryCategory.nome}
                  {extraCategoriesCount > 0 ? ` +${extraCategoriesCount}` : ''}
                </Badge>
              )}
            </div>
            <Badge variant={badgeVariant} solid>
              {formatStatus(badgeStatus)}
            </Badge>
          </div>
        </div>

        <div className={styles.content}>
          {!isEmpresa && targetAlimento.empresa?.nome && (
            <p className={styles.companyName}>
              <Store size={13} aria-hidden="true" />
              <span>{targetAlimento.empresa.nome}</span>
            </p>
          )}

          <h3 className={styles.title}>{targetAlimento.nome}</h3>

          {targetAlimento.descricao && (
            <p className={styles.description}>{targetAlimento.descricao}</p>
          )}

          <dl className={styles.metaBar}>
            <div className={styles.metaCell}>
              <dt className={styles.metaLabel}>
                <Package size={13} aria-hidden="true" />
                <span>{isEmpresa ? 'Estoque' : 'Disponível'}</span>
              </dt>
              <dd className={styles.metaValue}>
                {targetAlimento.quantidade} un. ·{' '}
                {formatPeso(targetAlimento.peso, targetAlimento.tipoPeso)}
              </dd>
            </div>

            <div className={styles.metaCellRight}>
              <dt className={styles.metaLabel}>
                <Calendar size={13} aria-hidden="true" />
                <span>Validade</span>
              </dt>
              <dd className={styles.metaValue}>{formatDateBR(targetAlimento.dataValidade)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {isEmpresa && (
        <div className={styles.footer}>
          <Button type="button" variant="secondary" size="sm" onClick={handleCardClick}>
            <Edit3 size={14} aria-hidden="true" />
            Editar
          </Button>
          {onDelete && (
            <Button type="button" variant="danger" size="sm" onClick={handleDeleteClick}>
              <Trash2 size={14} aria-hidden="true" />
              Excluir Lote
            </Button>
          )}
        </div>
      )}

      {!isEmpresa && footerSlot && <div className={styles.footer}>{footerSlot}</div>}
    </article>
  );
}
