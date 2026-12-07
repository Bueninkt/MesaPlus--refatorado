import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { AlimentoCard } from '../../../components/domain/AlimentoCard/AlimentoCard';
import { AlimentoModal } from '../../../components/domain/AlimentoModal/AlimentoModal';
import { Badge, Button, EmptyState, Modal, Pagination, Spinner } from '../../../components/ui';
import { useAuth } from '../../../hooks/useAuth';
import { usePagination } from '../../../hooks/usePagination';
import { pedidosService } from '../../../services/pedidosService';
import styles from './MeusPedidosPage.module.css';

const PAGE_SIZE = 4;

export function MeusPedidosPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [pedidos, setPedidos] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedPedido, setSelectedPedido] = useState(null);
  const [pedidoToCancel, setPedidoToCancel] = useState(null);
  const [isCanceling, setIsCanceling] = useState(false);

  const { page, pageSize, totalPages, setPage, clampPage } = usePagination({
    totalItems,
    pageSize: PAGE_SIZE,
    initialPage: 1,
  });

  const fetchPedidos = useCallback(
    async (targetPage = page, { silent = false } = {}) => {
      if (!user?.id) return null;

      if (!silent) {
        setIsLoading(true);
      }
      setLoadError('');

      try {
        const response = await pedidosService.list({
          page: targetPage,
          pageSize,
          incluirCancelados: false,
        });
        return response;
      } catch (err) {
        const message = err?.message || 'Não foi possível carregar suas reservas.';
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
      const response = await fetchPedidos(page);
      if (active && response) {
        setPedidos(response.items || []);
        setTotalItems(response.pagination?.totalItems ?? 0);
      }
    }

    run();
    return () => {
      active = false;
    };
  }, [fetchPedidos, page]);

  async function handleConfirmCancel() {
    if (!pedidoToCancel) return;

    setIsCanceling(true);
    try {
      await pedidosService.cancel(pedidoToCancel.id);
      toast.success('Reserva cancelada e estoque estornado.');

      const canceledId = pedidoToCancel.id;
      const nextTotal = Math.max(0, totalItems - 1);
      setPedidoToCancel(null);

      setPedidos((prev) => prev.filter((item) => item.id !== canceledId));
      setTotalItems(nextTotal);

      const maxPage = clampPage(nextTotal);
      if (page <= maxPage && nextTotal > 0) {
        const refreshed = await fetchPedidos(page, { silent: true });
        if (refreshed) {
          setPedidos(refreshed.items || []);
          setTotalItems(refreshed.pagination?.totalItems ?? nextTotal);
        }
      }
    } catch (err) {
      toast.error(err?.message || 'Não foi possível cancelar a reserva.');
    } finally {
      setIsCanceling(false);
    }
  }

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <Badge variant="mint">Minhas Reservas</Badge>
          <h1 className={styles.title}>Meus Pedidos</h1>
          <p className={styles.subtitle}>
            {isLoading
              ? 'Carregando suas reservas ativas...'
              : `${totalItems} ${totalItems === 1 ? 'reserva ativa para retirada' : 'reservas ativas para retirada'}`}
          </p>
        </div>

        <Button type="button" variant="brand" onClick={() => navigate('/app/catalogo')}>
          <Plus size={16} aria-hidden="true" />
          Nova Reserva
        </Button>
      </header>

      {isLoading && (
        <div className={styles.loadingState}>
          <Spinner size="md" label="Carregando reservas..." />
          <span>Buscando suas reservas ativas...</span>
        </div>
      )}

      {!isLoading && loadError && (
        <div className={styles.errorState}>
          <p className={styles.errorText}>{loadError}</p>
          <Button
            type="button"
            variant="secondary"
            onClick={async () => {
              const response = await fetchPedidos(page);
              if (response) {
                setPedidos(response.items || []);
                setTotalItems(response.pagination?.totalItems ?? 0);
              }
            }}
          >
            Tentar novamente
          </Button>
        </div>
      )}

      {!isLoading && !loadError && pedidos.length === 0 && (
        <EmptyState
          icon={<ShoppingBag size={32} aria-hidden="true" />}
          title="Você ainda não possui reservas ativas"
          description="Explore o catálogo de doações disponíveis e reserve alimentos das empresas parceiras."
          action={
            <Button type="button" variant="brand" onClick={() => navigate('/app/catalogo')}>
              <Plus size={16} aria-hidden="true" />
              Explorar catálogo
            </Button>
          }
        />
      )}

      {!isLoading && !loadError && pedidos.length > 0 && (
        <>
          <div className={styles.grid}>
            {pedidos.map((pedido) => (
              <AlimentoCard
                key={pedido.id}
                variant="pedido"
                pedido={pedido}
                alimento={pedido.alimento}
                onSelect={(selected) => setSelectedPedido(selected)}
                onCancel={(target) => setPedidoToCancel(target)}
                isCanceling={isCanceling && pedidoToCancel?.id === pedido.id}
              />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            disabled={isLoading || isCanceling}
          />
        </>
      )}

      <AlimentoModal
        isOpen={Boolean(selectedPedido)}
        alimentoId={selectedPedido?.alimentoId}
        pedido={selectedPedido}
        isPedidoPage
        onClose={() => setSelectedPedido(null)}
        onCancelPedido={(pedido) => {
          setSelectedPedido(null);
          setPedidoToCancel(pedido);
        }}
      />

      <Modal
        isOpen={Boolean(pedidoToCancel)}
        onClose={() => !isCanceling && setPedidoToCancel(null)}
        title="Cancelar reserva"
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPedidoToCancel(null)}
              disabled={isCanceling}
            >
              Manter reserva
            </Button>
            <Button
              type="button"
              variant="dangerSolid"
              onClick={handleConfirmCancel}
              isLoading={isCanceling}
            >
              Confirmar cancelamento
            </Button>
          </>
        }
      >
        <p className={styles.confirmText}>
          Deseja cancelar a reserva de <strong>{pedidoToCancel?.quantidade} un.</strong> de{' '}
          <strong>{pedidoToCancel?.alimento?.nome}</strong>? O estoque será devolvido imediatamente
          para a empresa doadora.
        </p>
      </Modal>
    </section>
  );
}
