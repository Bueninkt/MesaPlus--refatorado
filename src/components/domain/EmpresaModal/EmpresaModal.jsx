import { useCallback, useEffect, useState } from 'react';
import { Building2, FileText, Heart, MapPin, PackageOpen, Phone } from 'lucide-react';
import { toast } from 'sonner';
import placeholderAvatar from '../../../assets/images/placeholder-avatar.svg';
import { useAuth } from '../../../hooks/useAuth';
import { usePagination } from '../../../hooks/usePagination';
import { alimentosService } from '../../../services/alimentosService';
import { empresasService } from '../../../services/empresasService';
import { favoritosService } from '../../../services/favoritosService';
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
  onToggleFavorite,
  onFavoriteChange,
  onReserveAlimento,
  isReservingAlimento = false,
  onReserveSuccess,
}) {
  const { user } = useAuth();

  const [empresa, setEmpresa] = useState(null);
  const [isLoadingEmpresa, setIsLoadingEmpresa] = useState(false);
  const [empresaError, setEmpresaError] = useState('');

  const [alimentos, setAlimentos] = useState([]);
  const [totalAlimentos, setTotalAlimentos] = useState(0);
  const [isLoadingAlimentos, setIsLoadingAlimentos] = useState(false);
  const [alimentosError, setAlimentosError] = useState('');

  const [isFavorited, setIsFavorited] = useState(false);
  const [favoritoId, setFavoritoId] = useState(null);
  const [isCheckingFavorite, setIsCheckingFavorite] = useState(false);
  const [isMutatingFavorite, setIsMutatingFavorite] = useState(false);

  const [selectedAlimentoId, setSelectedAlimentoId] = useState(null);

  const isBeneficiario = user?.tipo === 'ong' || user?.tipo === 'usuario';
  const canShowFavorite = !ocultarFavorito && isBeneficiario;

  const { page, pageSize, totalPages, setPage, resetPage, clampPage } = usePagination({
    totalItems: totalAlimentos,
    pageSize: EMPRESA_ALIMENTOS_PAGE_SIZE,
    initialPage: 1,
  });

  // Reseta paginação interna e painel lateral ao trocar de empresa ou fechar modal
  useEffect(() => {
    resetPage();
    setSelectedAlimentoId(null);
  }, [isOpen, empresaId, resetPage]);

  // Verifica estado inicial de favorito ao abrir para perfis beneficiários
  useEffect(() => {
    if (!isOpen || !empresaId || !canShowFavorite) {
      setIsFavorited(false);
      setFavoritoId(null);
      setIsCheckingFavorite(false);
      return undefined;
    }

    let active = true;

    async function verifyFavoriteStatus() {
      setIsCheckingFavorite(true);
      try {
        const status = await favoritosService.check(empresaId);
        if (active) {
          setIsFavorited(Boolean(status?.favorited));
          setFavoritoId(status?.favoritoId ?? null);
        }
      } catch {
        if (active) {
          setIsFavorited(false);
          setFavoritoId(null);
        }
      } finally {
        if (active) {
          setIsCheckingFavorite(false);
        }
      }
    }

    verifyFavoriteStatus();
    return () => {
      active = false;
    };
  }, [isOpen, empresaId, canShowFavorite]);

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

  const loadEmpresaAlimentos = useCallback(
    async (targetPage = page) => {
      if (!empresaId) return null;

      setIsLoadingAlimentos(true);
      setAlimentosError('');

      try {
        const response = await alimentosService.listByEmpresa(empresaId, {
          page: targetPage,
          pageSize,
          apenasDisponiveis: true,
        });
        return response;
      } catch (err) {
        const message =
          err?.message || 'Não foi possível carregar os alimentos disponíveis desta empresa.';
        setAlimentosError(message);
        toast.error(message);
        return null;
      } finally {
        setIsLoadingAlimentos(false);
      }
    },
    [empresaId, page, pageSize]
  );

  // Carrega alimentos disponíveis da empresa (paginação interna de 2 por página)
  useEffect(() => {
    if (!isOpen || !empresaId) {
      return undefined;
    }

    let active = true;

    async function run() {
      const response = await loadEmpresaAlimentos(page);
      if (active && response) {
        setAlimentos(response.items || []);
        setTotalAlimentos(response.pagination?.totalItems ?? 0);
      }
    }

    run();
    return () => {
      active = false;
    };
  }, [isOpen, empresaId, page, loadEmpresaAlimentos]);

  function handleImageError(event) {
    if (event.currentTarget.src !== placeholderAvatar) {
      event.currentTarget.src = placeholderAvatar;
    }
  }

  async function handleFavoriteClick() {
    if (!empresa || isMutatingFavorite || isCheckingFavorite) return;

    if (typeof onToggleFavorite === 'function') {
      await onToggleFavorite(empresa);
      return;
    }

    setIsMutatingFavorite(true);
    try {
      if (!isFavorited) {
        const created = await favoritosService.add({ empresaId: empresa.id });
        setIsFavorited(true);
        setFavoritoId(created?.id ?? null);
        toast.success('Empresa adicionada aos favoritos!');
        onFavoriteChange?.({
          empresaId: empresa.id,
          favorited: true,
          favoritoId: created?.id ?? null,
        });
      } else {
        let targetFavoritoId = favoritoId;
        if (!targetFavoritoId) {
          const checkRes = await favoritosService.check(empresa.id);
          targetFavoritoId = checkRes?.favoritoId ?? null;
        }

        if (targetFavoritoId) {
          await favoritosService.remove(targetFavoritoId);
        }

        setIsFavorited(false);
        setFavoritoId(null);
        toast.success('Empresa removida dos favoritos.');
        onFavoriteChange?.({
          empresaId: empresa.id,
          favorited: false,
          favoritoId: null,
        });
      }
    } catch (err) {
      if (err?.code === 'ALREADY_FAVORITED') {
        setIsFavorited(true);
        try {
          const synced = await favoritosService.check(empresa.id);
          setFavoritoId(synced?.favoritoId ?? null);
        } catch {
          // Mantém estado visual favoritado mesmo se rechecagem falhar
        }
        toast.info(err.message || 'Esta empresa já está nos seus favoritos.');
      } else {
        toast.error(err?.message || 'Não foi possível atualizar os favoritos.');
      }
    } finally {
      setIsMutatingFavorite(false);
    }
  }

  async function handleInlineReserveSuccess(novoPedido) {
    setSelectedAlimentoId(null);
    onReserveSuccess?.(novoPedido);

    const response = await loadEmpresaAlimentos(page);
    if (response) {
      const nextTotal = response.pagination?.totalItems ?? 0;
      setAlimentos(response.items || []);
      setTotalAlimentos(nextTotal);
      clampPage(nextTotal);
    }

    onClose?.();
  }

  function handleClose() {
    if (isMutatingFavorite || isReservingAlimento) return;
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

              {canShowFavorite && (
                <Button
                  type="button"
                  variant={isFavorited ? 'primary' : 'outline'}
                  size="sm"
                  onClick={handleFavoriteClick}
                  disabled={isCheckingFavorite}
                  isLoading={isMutatingFavorite}
                  aria-pressed={isFavorited}
                  title={isFavorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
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
                onReserveSuccess={handleInlineReserveSuccess}
                onClose={() => setSelectedAlimentoId(null)}
              />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
