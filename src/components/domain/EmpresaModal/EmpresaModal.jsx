import { useCallback, useEffect, useState } from 'react';
import { Building2, FileText, Heart, MapPin, PackageOpen, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../../hooks/useAuth';
import { usePagination } from '../../../hooks/usePagination';
import { alimentosService } from '../../../services/alimentosService';
import { empresasService } from '../../../services/empresasService';
import { favoritosService } from '../../../services/favoritosService';
import { maskCNPJ, maskPhone } from '../../../utils/masks';
import { Button, EmptyState, Modal, Pagination, SafeImage, Spinner } from '../../ui';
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

  const contextKey = isOpen && empresaId ? String(empresaId) : null;
  const [selectedState, setSelectedState] = useState({ key: null, id: null });
  const selectedAlimentoId =
    contextKey && selectedState.key === contextKey ? selectedState.id : null;
  const setSelectedAlimentoId = useCallback(
    (nextId) => {
      setSelectedState({ key: contextKey, id: nextId });
    },
    [contextKey]
  );

  const isBeneficiario = user?.tipo === 'ong' || user?.tipo === 'usuario';
  const canShowFavorite = !ocultarFavorito && isBeneficiario;

  const { page, pageSize, totalPages, setPage, clampPage } = usePagination({
    totalItems: totalAlimentos,
    pageSize: EMPRESA_ALIMENTOS_PAGE_SIZE,
    initialPage: 1,
  });

  useEffect(() => {
    if (!isOpen || !empresaId) {
      return undefined;
    }

    let active = true;

    async function verifyFavoriteStatus() {
      if (!canShowFavorite) {
        if (active) {
          setIsFavorited(false);
          setFavoritoId(null);
          setIsCheckingFavorite(false);
        }
        return;
      }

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
      size={hasDetailPanel ? 'xl' : 'lg'}
      footer={
        <div className={styles.footer}>
          <Button type="button" variant="secondary" onClick={handleClose}>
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
            <div className={styles.coverBanner}>
              {empresa.foto?.url && (
                <SafeImage
                  src={empresa.foto.url}
                  alt=""
                  fallbackType="alimento"
                  className={styles.coverBackdrop}
                />
              )}
              <div className={styles.coverOverlay}>
                <div className={styles.companyIdentity}>
                  <div className={styles.avatarWrapper}>
                    <SafeImage
                      src={empresa.foto?.url}
                      alt={empresa.nome}
                      fallbackType="avatar"
                      eager
                      className={styles.avatar}
                    />
                  </div>
                  <div className={styles.identityText}>
                    <span className={styles.companyTag}>
                      <Building2 size={13} aria-hidden="true" />
                      Empresa parceira
                    </span>
                    <h3 className={styles.companyName}>{empresa.nome}</h3>
                  </div>
                </div>

                {canShowFavorite && (
                  <button
                    type="button"
                    onClick={handleFavoriteClick}
                    disabled={isCheckingFavorite || isMutatingFavorite}
                    aria-pressed={isFavorited}
                    title={isFavorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                    className={`${styles.favoritePill} ${isFavorited ? styles.favoritePillActive : ''}`.trim()}
                  >
                    <Heart
                      size={15}
                      aria-hidden="true"
                      fill={isFavorited ? 'currentColor' : 'none'}
                      className={styles.favoriteHeart}
                    />
                    <span>{isFavorited ? 'Favoritada' : 'Favoritar empresa'}</span>
                  </button>
                )}
              </div>
            </div>

            <dl className={styles.infoList}>
              <div className={styles.infoItem}>
                <dt className={styles.infoLabel}>
                  <Phone size={14} aria-hidden="true" />
                  Telefone
                </dt>
                <dd className={styles.infoValue}>
                  {empresa.telefone ? maskPhone(empresa.telefone) : 'Não informado'}
                </dd>
              </div>

              <div className={styles.infoItem}>
                <dt className={styles.infoLabel}>
                  <FileText size={14} aria-hidden="true" />
                  CNPJ / MEI
                </dt>
                <dd className={styles.infoValue}>
                  {empresa.cnpjMei ? maskCNPJ(empresa.cnpjMei) : 'Não informado'}
                </dd>
              </div>

              <div className={styles.infoItemFull}>
                <dt className={styles.infoLabel}>
                  <MapPin size={14} aria-hidden="true" />
                  Endereço de retirada
                </dt>
                <dd className={styles.infoValue}>
                  {empresa.endereco || 'Não informado'}
                </dd>
              </div>
            </dl>

            <div className={styles.foodsSection}>
              <div className={styles.foodsHeader}>
                <h4 className={styles.foodsTitle}>Lotes disponíveis para reserva</h4>
                {!isLoadingAlimentos && !alimentosError && (
                  <span className={styles.foodsCount}>
                    {totalAlimentos} {totalAlimentos === 1 ? 'lote' : 'lotes'}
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
                  icon={<PackageOpen size={30} aria-hidden="true" />}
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
