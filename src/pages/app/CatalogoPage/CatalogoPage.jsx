import { useCallback, useEffect, useState } from 'react';
import { PackageSearch, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { AlimentoCard } from '../../../components/domain/AlimentoCard/AlimentoCard';
import { AlimentoModal } from '../../../components/domain/AlimentoModal/AlimentoModal';
import { CarrosselEmpresas } from '../../../components/domain/CarrosselEmpresas/CarrosselEmpresas';
import { EmpresaModal } from '../../../components/domain/EmpresaModal/EmpresaModal';
import { FiltrosCatalogo } from '../../../components/domain/FiltrosCatalogo/FiltrosCatalogo';
import { Badge, Button, EmptyState, Pagination, Spinner } from '../../../components/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useDebounce } from '../../../hooks/useDebounce';
import { usePagination } from '../../../hooks/usePagination';
import { alimentosService } from '../../../services/alimentosService';
import { catalogoAuxService } from '../../../services/catalogoAuxService';
import { empresasService } from '../../../services/empresasService';
import styles from './CatalogoPage.module.css';

const PAGE_SIZE = 4;

const INITIAL_FILTERS = {
  busca: '',
  categoriaId: null,
  empresaId: null,
  dataValidadeAte: '',
};

export function CatalogoPage() {
  const { user } = useAuth();

  const [empresas, setEmpresas] = useState([]);
  const [isLoadingEmpresas, setIsLoadingEmpresas] = useState(true);
  const [empresasError, setEmpresasError] = useState('');

  const [categorias, setCategorias] = useState([]);
  const [isLoadingCategorias, setIsLoadingCategorias] = useState(true);

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const debouncedBusca = useDebounce(filters.busca, 300);

  const [alimentos, setAlimentos] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoadingAlimentos, setIsLoadingAlimentos] = useState(true);
  const [alimentosError, setAlimentosError] = useState('');

  const [selectedAlimentoId, setSelectedAlimentoId] = useState(null);
  const [selectedEmpresaId, setSelectedEmpresaId] = useState(null);

  const { page, pageSize, totalPages, setPage, resetPage, clampPage } = usePagination({
    totalItems,
    pageSize: PAGE_SIZE,
    initialPage: 1,
  });

  const loadEmpresas = useCallback(async () => {
    setIsLoadingEmpresas(true);
    setEmpresasError('');
    try {
      const data = await empresasService.list();
      setEmpresas(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = err?.message || 'Não foi possível carregar as empresas parceiras.';
      setEmpresasError(message);
      toast.error(message);
    } finally {
      setIsLoadingEmpresas(false);
    }
  }, []);

  const loadCategorias = useCallback(async () => {
    setIsLoadingCategorias(true);
    try {
      const data = await catalogoAuxService.listCategorias();
      setCategorias(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err?.message || 'Não foi possível carregar as categorias.');
    } finally {
      setIsLoadingCategorias(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function run() {
      if (!active) return;
      await Promise.all([loadEmpresas(), loadCategorias()]);
    }

    run();
    return () => {
      active = false;
    };
  }, [loadEmpresas, loadCategorias]);

  const fetchAlimentos = useCallback(async () => {
    setIsLoadingAlimentos(true);
    setAlimentosError('');

    try {
      const response = await alimentosService.list({
        categoriaId: filters.categoriaId,
        empresaId: filters.empresaId,
        dataValidadeAte: filters.dataValidadeAte,
        busca: debouncedBusca,
        apenasDisponiveis: true,
        page,
        pageSize,
      });
      return response;
    } catch (err) {
      const message = err?.message || 'Não foi possível carregar o catálogo de alimentos.';
      setAlimentosError(message);
      toast.error(message);
      return null;
    } finally {
      setIsLoadingAlimentos(false);
    }
  }, [
    filters.categoriaId,
    filters.empresaId,
    filters.dataValidadeAte,
    debouncedBusca,
    page,
    pageSize,
  ]);

  useEffect(() => {
    let active = true;

    async function run() {
      const response = await fetchAlimentos();
      if (active && response) {
        setAlimentos(response.items || []);
        setTotalItems(response.pagination?.totalItems ?? 0);
      }
    }

    run();
    return () => {
      active = false;
    };
  }, [fetchAlimentos]);

  const handleReserveSuccess = useCallback(async () => {
    const response = await fetchAlimentos();
    if (response) {
      const nextTotal = response.pagination?.totalItems ?? 0;
      setAlimentos(response.items || []);
      setTotalItems(nextTotal);
      clampPage(nextTotal);
    }
  }, [fetchAlimentos, clampPage]);

  function handleFiltersChange(nextFilters) {
    setFilters(nextFilters);
    resetPage();
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
    resetPage();
  }

  const hasActiveFilters = Boolean(
    filters.busca.trim() ||
      filters.categoriaId !== null ||
      filters.empresaId !== null ||
      filters.dataValidadeAte
  );

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <Badge variant="sky">Catálogo Solidário</Badge>
          <h1 className={styles.title}>Catálogo de Alimentos</h1>
          <p className={styles.subtitle}>
            {user?.nome ? `Olá, ${user.nome}. ` : ''}
            Explore estabelecimentos parceiros e reserve alimentos frescos dentro do prazo de
            validade.
          </p>
        </div>
      </header>

      <CarrosselEmpresas
        empresas={empresas}
        isLoading={isLoadingEmpresas}
        error={empresasError}
        onSelectEmpresa={(empresa) => setSelectedEmpresaId(empresa.id)}
        onRetry={loadEmpresas}
      />

      <FiltrosCatalogo
        filters={filters}
        categorias={categorias}
        empresas={empresas}
        onChange={handleFiltersChange}
        onReset={handleResetFilters}
        isLoadingOptions={isLoadingCategorias || isLoadingEmpresas}
      />

      <section className={styles.catalogSection} aria-label="Alimentos disponíveis">
        <div className={styles.catalogHeader}>
          <h2 className={styles.sectionTitle}>Lotes Disponíveis</h2>
          {!isLoadingAlimentos && !alimentosError && (
            <span className={styles.resultCount}>
              {totalItems} {totalItems === 1 ? 'alimento encontrado' : 'alimentos encontrados'}
            </span>
          )}
        </div>

        {isLoadingAlimentos && (
          <div className={styles.loadingState}>
            <Spinner size="md" label="Carregando alimentos disponíveis..." />
            <span>Buscando alimentos disponíveis...</span>
          </div>
        )}

        {!isLoadingAlimentos && alimentosError && (
          <div className={styles.errorState}>
            <p className={styles.errorText}>{alimentosError}</p>
            <Button
              type="button"
              variant="secondary"
              onClick={async () => {
                const response = await fetchAlimentos();
                if (response) {
                  setAlimentos(response.items || []);
                  setTotalItems(response.pagination?.totalItems ?? 0);
                }
              }}
            >
              Tentar novamente
            </Button>
          </div>
        )}

        {!isLoadingAlimentos && !alimentosError && alimentos.length === 0 && (
          <EmptyState
            icon={<PackageSearch size={32} aria-hidden="true" />}
            title={
              hasActiveFilters
                ? 'Nenhum alimento corresponde aos filtros'
                : 'Nenhum alimento disponível no momento'
            }
            description={
              hasActiveFilters
                ? 'Tente ajustar ou remover alguns filtros para ver mais alimentos disponíveis.'
                : 'Assim que novas doações forem cadastradas pelas empresas parceiras, elas aparecerão aqui.'
            }
            action={
              hasActiveFilters ? (
                <Button type="button" variant="secondary" onClick={handleResetFilters}>
                  <RotateCcw size={15} aria-hidden="true" />
                  Limpar filtros
                </Button>
              ) : null
            }
          />
        )}

        {!isLoadingAlimentos && !alimentosError && alimentos.length > 0 && (
          <>
            <div className={styles.grid}>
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
      </section>

      <AlimentoModal
        isOpen={Boolean(selectedAlimentoId)}
        alimentoId={selectedAlimentoId}
        showReserveAction
        onReserveSuccess={handleReserveSuccess}
        onClose={() => setSelectedAlimentoId(null)}
      />

      <EmpresaModal
        isOpen={Boolean(selectedEmpresaId)}
        empresaId={selectedEmpresaId}
        onReserveSuccess={handleReserveSuccess}
        onClose={() => setSelectedEmpresaId(null)}
      />
    </section>
  );
}
