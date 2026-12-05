import { useEffect, useState } from 'react';
import { Building2, FileText, Heart, MapPin, PackageOpen, Phone } from 'lucide-react';
import { toast } from 'sonner';
import placeholderAvatar from '../../../assets/images/placeholder-avatar.svg';
import { usePagination } from '../../../hooks/usePagination';
import { alimentosService } from '../../../services/alimentosService';
import { empresasService } from '../../../services/empresasService';
import { maskCNPJ, maskPhone } from '../../../utils/masks';
import { Button, EmptyState, Modal, Pagination, Spinner } from '../../ui';
import { AlimentoCard } from '../AlimentoCard/AlimentoCard';
import { AlimentoModal } from '../AlimentoModal/AlimentoModal';
import styles from './EmpresaModal.module.css';

const EMPRESA_ALIMENTOS_PAGE_SIZE = 2;

export function EmpresaModal({
  isOpen,
  empresaId,
  onClose,
  ocultarFavorito = false,
  isFavorited = false,
  isFavoriting = false,
  onToggleFavorite,
  onReserveAlimento,
  isReservingAlimento = false,
}) {
  const [empresa, setEmpresa] = useState(null);
  const [isLoadingEmpresa, setIsLoadingEmpresa] = useState(false);
  const [empresaError, setEmpresaError] = useState('');

  const [alimentos, setAlimentos] = useState([]);
  const [totalAlimentos, setTotalAlimentos] = useState(0);
  const [isLoadingAlimentos, setIsLoadingAlimentos] = useState(false);
  const [alimentosError, setAlimentosError] = useState('');

  const [selectedAlimentoId, setSelectedAlimentoId] = useState(null);

  const { page, pageSize, totalPages, setPage, resetPage } = usePagination({
    totalItems: totalAlimentos,
    pageSize: EMPRESA_ALIMENTOS_PAGE_SIZE,
    initialPage: 1,
  });

  // Reseta paginação interna e painel lateral ao trocar de empresa ou fechar modal
  useEffect(() => {
    resetPage();
    setSelectedAlimentoId(null);
  }, [isOpen, empresaId, resetPage]);

  // Carrega detalhes da empresa
  useEffect(() => {
    if (!isOpen || !empresaId) {
      return undefined;
    }

    let active = true;

    async function fetchEmpresa() {
      setIsLoadingEmpresa(true);
      setEmpresaError('');
      setEmpresa(null);

      try {
        const data = await empresasService.getById(empresaId);
        if (active) {
          setEmpresa(data);
        }
      } catch (err) {
        if (active) {
          const message = err?.message || 'Não foi possível carregar os dados da empresa.';
          setEmpresaError(message);
          toast.error(message);
        }
      } finally {
        if (active) {
          setIsLoadingEmpresa(false);
        }
      }
    }

    fetchEmpresa();
    return () => {
      active = false;
    };
  }, [isOpen, empresaId]);

  // Carrega alimentos disponíveis da empresa (paginação interna de 2 por página)
  useEffect(() => {
    if (!isOpen || !empresaId) {
      return undefined;
    }

    let active = true;

    async function fetchAlimentos() {
      setIsLoadingAlimentos(true);
      setAlimentosError('');

      try {
        const response = await alimentosService.listByEmpresa(empresaId, {
          page,
          pageSize,
          apenasDisponiveis: true,
        });
        if (active) {
          setAlimentos(response.items || []);
          setTotalAlimentos(response.pagination?.totalItems ?? 0);
        }
      } catch (err) {
        if (active) {
          const message =
            err?.message || 'Não foi possível carregar os alimentos disponíveis desta empresa.';
          setAlimentosError(message);
          toast.error(message);
        }
      } finally {
        if (active) {
          setIsLoadingAlimentos(false);
        }
      }
    }

    fetchAlimentos();
    return () => {
      active = false;
    };
  }, [isOpen, empresaId, page, pageSize]);

  function handleImageError(event) {
    if (event.currentTarget.src !== placeholderAvatar) {
      event.currentTarget.src = placeholderAvatar;
    }
  }

  async function handleFavoriteClick() {
    if (!empresa) return;

    if (typeof onToggleFavorite === 'function') {
      await onToggleFavorite(empresa);
      return;
    }

    toast.info('Os favoritos serão ativados na próxima etapa.');
  }

  function handleClose() {
    if (isFavoriting || isReservingAlimento) return;
    setSelectedAlimentoId(null);
    onClose?.();
  }

  const hasDetailPanel = Boolean(selectedAlimentoId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={empresa?.nome || 'Detalhes da Empresa'}
      size="lg"
      className={hasDetailPanel ? styles.expandedDialog : ''}
      footer={
        <div className={styles.footer}>
          <Button type="button" variant="outline" onClick={handleClose}>
            Fechar
          </Button>
        </div>
      }
    >
      {isLoadingEmpresa && (
        <div className={styles.stateBox}>
          <Spinner size="md" label="Carregando dados da empresa..." />
          <span>Carregando dados da empresa...</span>
        </div>
      )}

      {!isLoadingEmpresa && empresaError && (
        <div className={styles.stateBox}>
          <p className={styles.errorText}>{empresaError}</p>
        </div>
      )}

      {!isLoadingEmpresa && !empresaError && empresa && (
        <div className={`${styles.layout} ${hasDetailPanel ? styles.layoutExpanded : ''}`.trim()}>
          <div className={styles.mainColumn}>
            <div className={styles.companyHeader}>
              <div className={styles.companyIdentity}>
                <div className={styles.avatarWrapper}>
                  <img
                    src={empresa.foto?.url || placeholderAvatar}
                    alt={empresa.nome}
                    onError={handleImageError}
                    className={styles.avatar}
                  />
                </div>
                <div className={styles.identityText}>
                  <h3 className={styles.companyName}>{empresa.nome}</h3>
                  <span className={styles.companyTag}>
                    <Building2 size={14} aria-hidden="true" />
                    Empresa parceira
                  </span>
                </div>
              </div>

              {!ocultarFavorito && (
                <Button
                  type="button"
                  variant={isFavorited ? 'primary' : 'outline'}
                  size="sm"
                  onClick={handleFavoriteClick}
                  isLoading={isFavoriting}
                >
                  <Heart
                    size={15}
                    aria-hidden="true"
                    fill={isFavorited ? 'currentColor' : 'none'}
                  />
                  {isFavorited ? 'Favoritada' : 'Favoritar empresa'}
                </Button>
              )}
            </div>

            <dl className={styles.infoList}>
              <div className={styles.infoItem}>
                <dt className={styles.infoLabel}>
                  <Phone size={15} aria-hidden="true" />
                  Telefone
                </dt>
                <dd className={styles.infoValue}>
                  {empresa.telefone ? maskPhone(empresa.telefone) : 'Não informado'}
                </dd>
              </div>

              <div className={styles.infoItem}>
                <dt className={styles.infoLabel}>
                  <FileText size={15} aria-hidden="true" />
                  CNPJ / MEI
                </dt>
                <dd className={styles.infoValue}>
                  {empresa.cnpjMei ? maskCNPJ(empresa.cnpjMei) : 'Não informado'}
                </dd>
              </div>

              <div className={styles.infoItemFull}>
                <dt className={styles.infoLabel}>
                  <MapPin size={15} aria-hidden="true" />
                  Endereço
                </dt>
                <dd className={styles.infoValue}>
                  {empresa.endereco || 'Não informado'}
                </dd>
              </div>
            </dl>

            <div className={styles.foodsSection}>
              <div className={styles.foodsHeader}>
                <h4 className={styles.foodsTitle}>Alimentos disponíveis</h4>
                {!isLoadingAlimentos && !alimentosError && (
                  <span className={styles.foodsCount}>
                    {totalAlimentos} {totalAlimentos === 1 ? 'item' : 'itens'}
                  </span>
                )}
              </div>

              {isLoadingAlimentos && (
                <div className={styles.stateBoxSmall}>
                  <Spinner size="sm" label="Carregando alimentos disponíveis..." />
                  <span>Buscando alimentos disponíveis...</span>
                </div>
              )}

              {!isLoadingAlimentos && alimentosError && (
                <p className={styles.errorText}>{alimentosError}</p>
              )}

              {!isLoadingAlimentos && !alimentosError && alimentos.length === 0 && (
                <EmptyState
                  icon={<PackageOpen size={32} aria-hidden="true" />}
                  title="Nenhum alimento disponível"
                  description="Esta empresa não possui alimentos disponíveis para reserva no momento."
                />
              )}

              {!isLoadingAlimentos && !alimentosError && alimentos.length > 0 && (
                <>
                  <div className={styles.foodsGrid}>
                    {alimentos.map((alimento) => (
                      <AlimentoCard
                        key={alimento.id}
                        alimento={alimento}
                        variant="catalogo"
                        onSelect={(item) => setSelectedAlimentoId(item.id)}
                      />
                    ))}
                  </div>

                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    disabled={isLoadingAlimentos}
                  />
                </>
              )}
            </div>
          </div>

          {hasDetailPanel && (
            <div className={styles.sideColumn}>
              <AlimentoModal
                inline
                isOpen={hasDetailPanel}
                alimentoId={selectedAlimentoId}
                showReserveAction
                onReserve={onReserveAlimento}
                isReserving={isReservingAlimento}
                onClose={() => setSelectedAlimentoId(null)}
              />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
