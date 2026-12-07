import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Store } from 'lucide-react';
import { toast } from 'sonner';
import { EmpresaCard } from '../../../components/domain/EmpresaCard/EmpresaCard';
import { EmpresaModal } from '../../../components/domain/EmpresaModal/EmpresaModal';
import { Badge, Button, EmptyState, Modal, Pagination, Spinner } from '../../../components/ui';
import { useAuth } from '../../../hooks/useAuth';
import { usePagination } from '../../../hooks/usePagination';
import { favoritosService } from '../../../services/favoritosService';
import styles from './FavoritosPage.module.css';

const PAGE_SIZE = 6;

export function FavoritosPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [favoritos, setFavoritos] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedEmpresaId, setSelectedEmpresaId] = useState(null);
  const [favoritoToRemove, setFavoritoToRemove] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const { page, pageSize, totalPages, setPage, clampPage } = usePagination({
    totalItems,
    pageSize: PAGE_SIZE,
    initialPage: 1,
  });

  const fetchFavoritos = useCallback(
    async (targetPage = page, { silent = false } = {}) => {
      if (!user?.id) return null;

      if (!silent) {
        setIsLoading(true);
      }
      setLoadError('');

      try {
        const response = await favoritosService.list({
          page: targetPage,
          pageSize,
        });
        return response;
      } catch (err) {
        const message = err?.message || 'Não foi possível carregar suas empresas favoritas.';
        setLoadError(message);
        toast.error(message);
        return null;
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [user?.id, page, pageSize]
  );

  useEffect(() => {
    let active = true;

    async function run() {
      const response = await fetchFavoritos(page);
      if (active && response) {
        setFavoritos(response.items || []);
        setTotalItems(response.pagination?.totalItems ?? 0);
      }
    }

    run();
    return () => {
      active = false;
    };
  }, [fetchFavoritos, page]);

  async function handleConfirmRemove() {
    if (!favoritoToRemove) return;

    setIsRemoving(true);
    try {
      await favoritosService.remove(favoritoToRemove.id);
      toast.success('Empresa removida dos favoritos.');

      const removedId = favoritoToRemove.id;
      const nextTotal = Math.max(0, totalItems - 1);
      setFavoritoToRemove(null);

      setFavoritos((prev) => prev.filter((item) => item.id !== removedId));
      setTotalItems(nextTotal);

      const maxPage = clampPage(nextTotal);
      if (page <= maxPage && nextTotal > 0) {
        const refreshed = await fetchFavoritos(page, { silent: true });
        if (refreshed) {
          setFavoritos(refreshed.items || []);
          setTotalItems(refreshed.pagination?.totalItems ?? nextTotal);
        }
      }
    } catch (err) {
      toast.error(err?.message || 'Não foi possível remover a empresa dos favoritos.');
    } finally {
      setIsRemoving(false);
    }
  }

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <Badge variant="mint">Parceiros Salvos</Badge>
          <h1 className={styles.title}>Empresas Favoritas</h1>
          <p className={styles.subtitle}>
            {isLoading
              ? 'Carregando suas empresas favoritas...'
              : `${totalItems} ${totalItems === 1 ? 'empresa favoritada' : 'empresas favoritadas'}`}
          </p>
        </div>

        <Button type="button" variant="outline" onClick={() => navigate('/app/catalogo')}>
          <Store size={16} aria-hidden="true" />
          Ir para o Catálogo
        </Button>
      </header>

      {isLoading && (
        <div className={styles.loadingState}>
          <Spinner size="md" label="Carregando empresas favoritas..." />
          <span>Buscando suas empresas favoritas...</span>
        </div>
      )}

      {!isLoading && loadError && (
        <div className={styles.errorState}>
          <p className={styles.errorText}>{loadError}</p>
          <Button
            type="button"
            variant="secondary"
            onClick={async () => {
              const response = await fetchFavoritos(page);
              if (response) {
                setFavoritos(response.items || []);
                setTotalItems(response.pagination?.totalItems ?? 0);
              }
            }}
          >
            Tentar novamente
          </Button>
        </div>
      )}

      {!isLoading && !loadError && favoritos.length === 0 && (
        <EmptyState
          icon={<Heart size={32} aria-hidden="true" />}
          title="Nenhuma empresa favoritada"
          description="Salve suas empresas doadoras preferidas no catálogo para acompanhar novas doações com facilidade."
          action={
            <Button type="button" variant="brand" onClick={() => navigate('/app/catalogo')}>
              Explorar empresas no catálogo
            </Button>
          }
        />
      )}

      {!isLoading && !loadError && favoritos.length > 0 && (
        <>
          <div className={styles.grid}>
            {favoritos.map((favorito) => (
              <EmpresaCard
                key={favorito.id}
                empresa={favorito.empresa}
                onSelect={() => setSelectedEmpresaId(favorito.empresaId)}
                onRemoveFavorite={() => setFavoritoToRemove(favorito)}
                isRemoving={isRemoving && favoritoToRemove?.id === favorito.id}
              />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            disabled={isLoading || isRemoving}
          />
        </>
      )}

      <EmpresaModal
        isOpen={Boolean(selectedEmpresaId)}
        empresaId={selectedEmpresaId}
        ocultarFavorito
        onClose={() => setSelectedEmpresaId(null)}
      />

      <Modal
        isOpen={Boolean(favoritoToRemove)}
        onClose={() => !isRemoving && setFavoritoToRemove(null)}
        title="Remover dos favoritos"
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setFavoritoToRemove(null)}
              disabled={isRemoving}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="dangerSolid"
              onClick={handleConfirmRemove}
              isLoading={isRemoving}
            >
              Remover favorito
            </Button>
          </>
        }
      >
        <p className={styles.confirmText}>
          Deseja remover <strong>{favoritoToRemove?.empresa?.nome}</strong> da sua lista de
          empresas favoritas?
        </p>
      </Modal>
    </section>
  );
}
