import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Layers, Package, PackageOpen, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { AlimentoCard } from '../../../components/domain/AlimentoCard/AlimentoCard';
import { AlimentoModal } from '../../../components/domain/AlimentoModal/AlimentoModal';
import { Badge, Button, EmptyState, Modal, Pagination, Spinner } from '../../../components/ui';
import { useAuth } from '../../../hooks/useAuth';
import { usePagination } from '../../../hooks/usePagination';
import { alimentosService } from '../../../services/alimentosService';
import styles from './MeusAlimentosEmpresaPage.module.css';

const PAGE_SIZE = 6;

export function MeusAlimentosEmpresaPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [alimentos, setAlimentos] = useState([]);
  const [allEmpresaAlimentos, setAllEmpresaAlimentos] = useState([]);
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

  const empresaId = user?.id;

  const loadAlimentos = useCallback(
    async (targetPage = page, { silent = false } = {}) => {
      if (!empresaId) return;

      if (!silent) {
        setIsLoading(true);
      }
      setLoadError('');

      try {
        const [pageResponse, summaryResponse] = await Promise.all([
          alimentosService.listByEmpresa(empresaId, {
            page: targetPage,
            pageSize,
          }),
          alimentosService.listByEmpresa(empresaId, {
            page: 1,
            pageSize: 500,
          }),
        ]);
        setAlimentos(pageResponse.items || []);
        setTotalItems(pageResponse.pagination?.totalItems ?? 0);
        setAllEmpresaAlimentos(summaryResponse.items || pageResponse.items || []);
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
    [empresaId, page, pageSize]
  );

  useEffect(() => {
    let active = true;

    async function run() {
      if (!active) return;
      await loadAlimentos(page);
    }

    run();
    return () => {
      active = false;
    };
  }, [loadAlimentos, page]);

  const kpis = useMemo(() => {
    const source = allEmpresaAlimentos;
    const lotesCadastrados = totalItems || source.length;
    const lotesAtivos = source.filter(
      (item) => item.status === 'disponivel' && Number(item.quantidade) > 0
    ).length;
    const unidadesDisponiveis = source.reduce((acc, item) => {
      if (item.status === 'disponivel' && Number(item.quantidade) > 0) {
        return acc + Number(item.quantidade);
      }
      return acc;
    }, 0);

    return {
      lotesCadastrados,
      lotesAtivos,
      unidadesDisponiveis,
    };
  }, [allEmpresaAlimentos, totalItems]);

  function handleUpdateSuccess(updatedAlimento) {
    setAlimentos((prev) =>
      prev.map((item) => (item.id === updatedAlimento.id ? updatedAlimento : item))
    );
    setAllEmpresaAlimentos((prev) =>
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

      setAlimentos((prev) => prev.filter((item) => item.id !== removedId));
      setAllEmpresaAlimentos((prev) => prev.filter((item) => item.id !== removedId));
      setTotalItems(nextTotal);

      const maxPage = clampPage(nextTotal);
      if (page <= maxPage && nextTotal > 0) {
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
        <div className={styles.headerText}>
          <Badge variant="sky">Painel da Empresa</Badge>
          <h1 className={styles.title}>Meus Alimentos</h1>
          <p className={styles.subtitle}>
            Gerencie seus lotes solidários, atualize quantidades e acompanhe a disponibilidade no
            catálogo.
          </p>
        </div>

        <Button
          type="button"
          variant="brand"
          onClick={() => navigate('/app/empresa/alimentos/novo')}
        >
          <Plus size={16} aria-hidden="true" />
          Cadastrar Novo Alimento
        </Button>
      </header>

      {/* Faixa de 3 KPIs reais em cards 22px */}
      <div className={styles.kpiStrip} aria-label="Indicadores dos lotes da empresa">
        <article className={styles.kpiCard}>
          <div className={styles.kpiIconBox} aria-hidden="true">
            <Layers size={18} />
          </div>
          <div className={styles.kpiContent}>
            <span className={styles.kpiLabel}>Lotes Cadastrados</span>
            <strong className={styles.kpiValue}>{isLoading ? '—' : kpis.lotesCadastrados}</strong>
          </div>
        </article>

        <article className={`${styles.kpiCard} ${styles.kpiCardBrand}`}>
          <div className={styles.kpiIconBoxBrand} aria-hidden="true">
            <CheckCircle2 size={18} />
          </div>
          <div className={styles.kpiContent}>
            <span className={styles.kpiLabel}>Lotes Ativos no Catálogo</span>
            <strong className={styles.kpiValueBrand}>{isLoading ? '—' : kpis.lotesAtivos}</strong>
          </div>
        </article>

        <article className={styles.kpiCard}>
          <div className={styles.kpiIconBox} aria-hidden="true">
            <Package size={18} />
          </div>
          <div className={styles.kpiContent}>
            <span className={styles.kpiLabel}>Unidades Disponíveis</span>
            <strong className={styles.kpiValue}>
              {isLoading ? '—' : `${kpis.unidadesDisponiveis} un.`}
            </strong>
          </div>
        </article>
      </div>

      {isLoading && (
        <div className={styles.loadingState}>
          <Spinner size="md" label="Carregando alimentos..." />
          <span>Buscando alimentos cadastrados...</span>
        </div>
      )}

      {!isLoading && loadError && (
        <div className={styles.errorState}>
          <p className={styles.errorText}>{loadError}</p>
          <Button type="button" variant="secondary" onClick={() => loadAlimentos(page)}>
            Tentar novamente
          </Button>
        </div>
      )}

      {!isLoading && !loadError && alimentos.length === 0 && (
        <EmptyState
          icon={<PackageOpen size={32} aria-hidden="true" />}
          title="Nenhum alimento cadastrado"
          description="Cadastre seus alimentos disponíveis para doação e ajude ONGs e pessoas da sua região."
          action={
            <Button
              type="button"
              variant="brand"
              onClick={() => navigate('/app/empresa/alimentos/novo')}
            >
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
              variant="secondary"
              onClick={() => setAlimentoToDelete(null)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="dangerSolid"
              onClick={handleConfirmDelete}
              isLoading={isDeleting}
            >
              Excluir alimento
            </Button>
          </>
        }
      >
        <p className={styles.confirmText}>
          Tem certeza que deseja excluir o lote <strong>{alimentoToDelete?.nome}</strong>? Essa
          ação não poderá ser desfeita.
        </p>
      </Modal>
    </section>
  );
}
