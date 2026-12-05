import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PackageOpen, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { AlimentoCard } from '../../../components/domain/AlimentoCard/AlimentoCard';
import { AlimentoModal } from '../../../components/domain/AlimentoModal/AlimentoModal';
import { Button, EmptyState, Modal, Pagination, Spinner } from '../../../components/ui';
import { useAuth } from '../../../hooks/useAuth';
import { usePagination } from '../../../hooks/usePagination';
import { alimentosService } from '../../../services/alimentosService';
import styles from './MeusAlimentosEmpresaPage.module.css';

const PAGE_SIZE = 6;

export function MeusAlimentosEmpresaPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [alimentos, setAlimentos] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedAlimentoId, setSelectedAlimentoId] = useState(null);
  const [alimentoToDelete, setAlimentoToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { page, pageSize, totalPages, setPage, clampPage } = usePagination({
    totalItems,
    pageSize: PAGE_SIZE,
    initialPage: 1,
  });

  const loadAlimentos = useCallback(
    async (targetPage = page, { silent = false } = {}) => {
      if (!user?.id) return;

      if (!silent) {
        setIsLoading(true);
      }
      setLoadError('');

      try {
        const response = await alimentosService.listByEmpresa(user.id, {
          page: targetPage,
          pageSize,
        });
        setAlimentos(response.items || []);
        setTotalItems(response.pagination?.totalItems ?? 0);
      } catch (err) {
        const message = err?.message || 'Não foi possível carregar seus alimentos.';
        setLoadError(message);
        toast.error(message);
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [user?.id, page, pageSize]
  );

  useEffect(() => {
    loadAlimentos(page);
  }, [loadAlimentos, page]);

  function handleUpdateSuccess(updatedAlimento) {
    setAlimentos((prev) =>
      prev.map((item) => (item.id === updatedAlimento.id ? updatedAlimento : item))
    );
  }

  async function handleConfirmDelete() {
    if (!alimentoToDelete) return;

    setIsDeleting(true);
    try {
      await alimentosService.remove(alimentoToDelete.id);
      toast.success('Alimento excluído com sucesso!');

      const removedId = alimentoToDelete.id;
      const nextTotal = Math.max(0, totalItems - 1);
      setAlimentoToDelete(null);

      // Atualização imediata no estado local
      setAlimentos((prev) => prev.filter((item) => item.id !== removedId));
      setTotalItems(nextTotal);

      const maxPage = clampPage(nextTotal);
      if (page <= maxPage && nextTotal > 0) {
        // Recarrega silenciosamente a página atual para preencher eventual vaga com itens da próxima página
        await loadAlimentos(page, { silent: true });
      }
    } catch (err) {
      toast.error(err?.message || 'Não foi possível excluir o alimento.');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Meus Alimentos</h1>
          <p className={styles.subtitle}>
            {isLoading
              ? 'Carregando alimentos cadastrados...'
              : `${totalItems} ${totalItems === 1 ? 'alimento cadastrado' : 'alimentos cadastrados'}`}
          </p>
        </div>

        <Button type="button" onClick={() => navigate('/app/empresa/alimentos/novo')}>
          <Plus size={16} aria-hidden="true" />
          Cadastrar Alimento
        </Button>
      </header>

      {isLoading && (
        <div className={styles.loadingState}>
          <Spinner size="md" label="Carregando alimentos..." />
          <span>Buscando alimentos cadastrados...</span>
        </div>
      )}

      {!isLoading && loadError && (
        <div className={styles.errorState}>
          <p>{loadError}</p>
          <Button type="button" variant="outline" onClick={() => loadAlimentos(page)}>
            Tentar novamente
          </Button>
        </div>
      )}

      {!isLoading && !loadError && alimentos.length === 0 && (
        <EmptyState
          icon={<PackageOpen size={40} aria-hidden="true" />}
          title="Nenhum alimento cadastrado"
          description="Cadastre seus alimentos disponíveis para doação e ajude ONGs e pessoas da sua região."
          action={
            <Button type="button" onClick={() => navigate('/app/empresa/alimentos/novo')}>
              <Plus size={16} aria-hidden="true" />
              Cadastrar primeiro alimento
            </Button>
          }
        />
      )}

      {!isLoading && !loadError && alimentos.length > 0 && (
        <>
          <div className={styles.grid}>
            {alimentos.map((alimento) => (
              <AlimentoCard
                key={alimento.id}
                alimento={alimento}
                variant="empresa"
                onSelect={(item) => setSelectedAlimentoId(item.id)}
                onDelete={(item) => setAlimentoToDelete(item)}
              />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            disabled={isLoading || isDeleting}
          />
        </>
      )}

      <AlimentoModal
        isOpen={Boolean(selectedAlimentoId)}
        alimentoId={selectedAlimentoId}
        canEdit
        onClose={() => setSelectedAlimentoId(null)}
        onUpdateSuccess={handleUpdateSuccess}
        onDeleteRequest={(alimento) => {
          setSelectedAlimentoId(null);
          setAlimentoToDelete(alimento);
        }}
      />

      <Modal
        isOpen={Boolean(alimentoToDelete)}
        onClose={() => !isDeleting && setAlimentoToDelete(null)}
        title="Confirmar exclusão"
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAlimentoToDelete(null)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="danger"
              onClick={handleConfirmDelete}
              isLoading={isDeleting}
            >
              Excluir alimento
            </Button>
          </>
        }
      >
        <p className={styles.confirmText}>
          Tem certeza que deseja excluir{' '}
          <strong>{alimentoToDelete?.nome}</strong>? Essa ação não poderá ser desfeita.
        </p>
      </Modal>
    </section>
  );
}
