import { useEffect, useState } from 'react';
import {
  Calendar,
  Edit3,
  MapPin,
  Minus,
  Package,
  Plus,
  Scale,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import placeholderAlimento from '../../../assets/images/placeholder-alimento.svg';
import { alimentosService } from '../../../services/alimentosService';
import { formatDateBR, formatPeso, formatStatus } from '../../../utils/formatters';
import { Badge, Button, Modal, Spinner } from '../../ui';
import { getAlimentoStatusVariant } from '../AlimentoCard/AlimentoCard';
import { AlimentoForm } from '../AlimentoForm/AlimentoForm';
import styles from './AlimentoModal.module.css';

export function AlimentoModal({
  isOpen,
  alimentoId,
  canEdit = false,
  inline = false,
  showReserveAction = false,
  onReserve,
  isReserving = false,
  onClose,
  onUpdateSuccess,
  onDeleteRequest,
}) {
  const [alimento, setAlimento] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [quantidadeReserva, setQuantidadeReserva] = useState(1);

  useEffect(() => {
    if (!isOpen || !alimentoId) {
      setIsEditing(false);
      setQuantidadeReserva(1);
      return undefined;
    }

    let active = true;

    async function fetchDetails() {
      setIsLoading(true);
      setLoadError('');
      setIsEditing(false);
      setQuantidadeReserva(1);

      try {
        const data = await alimentosService.getById(alimentoId);
        if (active) {
          setAlimento(data);
        }
      } catch (err) {
        if (active) {
          const message = err?.message || 'Não foi possível carregar os detalhes do alimento.';
          setLoadError(message);
          toast.error(message);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchDetails();
    return () => {
      active = false;
    };
  }, [isOpen, alimentoId]);

  const maxQuantidade = Math.max(1, Number(alimento?.quantidade) || 1);

  useEffect(() => {
    setQuantidadeReserva((prev) => Math.min(Math.max(1, prev), maxQuantidade));
  }, [maxQuantidade]);

  async function handleSave(payload) {
    if (!alimento) return;

    setIsSaving(true);
    try {
      const updated = await alimentosService.update(alimento.id, payload);
      setAlimento(updated);
      setIsEditing(false);
      toast.success('Alimento atualizado com sucesso!');
      onUpdateSuccess?.(updated);
    } catch (err) {
      toast.error(err?.message || 'Não foi possível salvar as alterações.');
    } finally {
      setIsSaving(false);
    }
  }

  function handleClose() {
    if (isSaving || isReserving) return;
    setIsEditing(false);
    onClose?.();
  }

  function handleImageError(event) {
    if (event.currentTarget.src !== placeholderAlimento) {
      event.currentTarget.src = placeholderAlimento;
    }
  }

  function handleDecrementQuantidade() {
    setQuantidadeReserva((prev) => Math.max(1, prev - 1));
  }

  function handleIncrementQuantidade() {
    setQuantidadeReserva((prev) => Math.min(maxQuantidade, prev + 1));
  }

  function handleQuantidadeInputChange(event) {
    const raw = event.target.value;
    if (raw === '') {
      setQuantidadeReserva(1);
      return;
    }
    const parsed = Math.floor(Number(raw));
    if (!Number.isFinite(parsed)) return;
    setQuantidadeReserva(Math.min(Math.max(1, parsed), maxQuantidade));
  }

  async function handleReserveClick() {
    if (!alimento) return;

    if (typeof onReserve === 'function') {
      await onReserve({ alimento, quantidade: quantidadeReserva });
      return;
    }

    toast.info('A reserva de alimentos será ativada na próxima etapa.');
  }

  const canReserve =
    showReserveAction &&
    !canEdit &&
    !isEditing &&
    alimento?.status === 'disponivel' &&
    Number(alimento?.quantidade) > 0;

  const modalTitle = isEditing
    ? 'Editar Alimento'
    : alimento?.nome || 'Detalhes do Alimento';

  const viewFooter =
    !isLoading && !loadError && alimento && !isEditing ? (
      <div className={styles.footerActions}>
        {canEdit && onDeleteRequest && (
          <Button
            type="button"
            variant="danger"
            onClick={() => onDeleteRequest(alimento)}
          >
            <Trash2 size={16} aria-hidden="true" />
            Excluir
          </Button>
        )}
        <div className={styles.footerRight}>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isReserving}
          >
            Fechar
          </Button>
          {canEdit && (
            <Button type="button" onClick={() => setIsEditing(true)}>
              <Edit3 size={16} aria-hidden="true" />
              Editar
            </Button>
          )}
        </div>
      </div>
    ) : null;

  const bodyContent = (
    <>
      {isLoading && (
        <div className={styles.stateBox}>
          <Spinner size="md" label="Carregando detalhes do alimento..." />
          <span>Carregando detalhes...</span>
        </div>
      )}

      {!isLoading && loadError && (
        <div className={styles.stateBox}>
          <p className={styles.errorText}>{loadError}</p>
          <Button type="button" variant="outline" onClick={handleClose}>
            Fechar
          </Button>
        </div>
      )}

      {!isLoading && !loadError && alimento && isEditing && (
        <AlimentoForm
          mode="edit"
          initialValues={alimento}
          onSubmit={handleSave}
          onCancel={() => setIsEditing(false)}
          isSubmitting={isSaving}
        />
      )}

      {!isLoading && !loadError && alimento && !isEditing && (
        <div className={styles.detailLayout}>
          <div className={styles.imageContainer}>
            <img
              src={alimento.imagem?.url || placeholderAlimento}
              alt={alimento.nome}
              onError={handleImageError}
              className={styles.image}
            />
          </div>

          <div className={styles.headerMeta}>
            <Badge variant={getAlimentoStatusVariant(alimento.status)}>
              {formatStatus(alimento.status)}
            </Badge>

            {Array.isArray(alimento.categorias) && alimento.categorias.length > 0 && (
              <div className={styles.categories}>
                {alimento.categorias.map((cat) => (
                  <Badge key={cat.id} variant="neutral">
                    {cat.nome}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <dl className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>
                <Calendar size={15} aria-hidden="true" />
                Validade
              </dt>
              <dd className={styles.infoValue}>{formatDateBR(alimento.dataValidade)}</dd>
            </div>

            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>
                <Scale size={15} aria-hidden="true" />
                Peso
              </dt>
              <dd className={styles.infoValue}>
                {formatPeso(alimento.peso, alimento.tipoPeso)}
              </dd>
            </div>

            <div className={styles.infoItem}>
              <dt className={styles.infoLabel}>
                <Package size={15} aria-hidden="true" />
                Quantidade disponível
              </dt>
              <dd className={styles.infoValue}>{alimento.quantidade} un.</dd>
            </div>
          </dl>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Descrição</h3>
            <p className={styles.description}>{alimento.descricao}</p>
          </div>

          {alimento.empresa && (
            <div className={styles.empresaBox}>
              <div className={styles.empresaRow}>
                <Store size={15} aria-hidden="true" />
                <strong>{alimento.empresa.nome}</strong>
              </div>
              {alimento.empresa.endereco && (
                <div className={styles.empresaRow}>
                  <MapPin size={15} aria-hidden="true" />
                  <span>{alimento.empresa.endereco}</span>
                </div>
              )}
            </div>
          )}

          {canReserve && (
            <div className={styles.reserveBox}>
              <div className={styles.quantityRow}>
                <span className={styles.quantityLabel}>Quantidade para reserva</span>
                <div className={styles.quantityControls}>
                  <button
                    type="button"
                    className={styles.quantityButton}
                    onClick={handleDecrementQuantidade}
                    disabled={isReserving || quantidadeReserva <= 1}
                    aria-label="Diminuir quantidade"
                  >
                    <Minus size={14} aria-hidden="true" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={maxQuantidade}
                    value={quantidadeReserva}
                    onChange={handleQuantidadeInputChange}
                    disabled={isReserving}
                    className={styles.quantityInput}
                    aria-label="Quantidade desejada"
                  />
                  <button
                    type="button"
                    className={styles.quantityButton}
                    onClick={handleIncrementQuantidade}
                    disabled={isReserving || quantidadeReserva >= maxQuantidade}
                    aria-label="Aumentar quantidade"
                  >
                    <Plus size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <Button
                type="button"
                fullWidth
                onClick={handleReserveClick}
                isLoading={isReserving}
              >
                <ShoppingBag size={16} aria-hidden="true" />
                Reservar alimento
              </Button>
            </div>
          )}
        </div>
      )}
    </>
  );

  if (inline) {
    if (!isOpen) return null;

    return (
      <aside className={styles.inlinePanel} aria-label={modalTitle}>
        <header className={styles.inlineHeader}>
          <h3 className={styles.inlineTitle}>{modalTitle}</h3>
          <button
            type="button"
            onClick={handleClose}
            className={styles.inlineCloseButton}
            aria-label="Fechar detalhes do alimento"
            disabled={isReserving}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className={styles.inlineBody}>{bodyContent}</div>
      </aside>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={modalTitle}
      size={isEditing ? 'lg' : 'md'}
      footer={viewFooter}
    >
      {bodyContent}
    </Modal>
  );
}
