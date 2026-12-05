import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Store } from 'lucide-react';
import { Button, EmptyState, Spinner } from '../../ui';
import { EmpresaCard } from '../EmpresaCard/EmpresaCard';
import styles from './CarrosselEmpresas.module.css';

const SCROLL_STEP_PX = 320;

export function CarrosselEmpresas({
  empresas = [],
  isLoading = false,
  error = '',
  onSelectEmpresa,
  onRetry,
}) {
  const trackRef = useRef(null);

  function handleScroll(direction) {
    const container = trackRef.current;
    if (!container) return;
    container.scrollBy({
      left: direction * SCROLL_STEP_PX,
      behavior: 'smooth',
    });
  }

  return (
    <section className={styles.section} aria-label="Empresas parceiras">
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Empresas Parceiras</h2>
          <p className={styles.subtitle}>
            Clique em uma empresa para conhecer seus dados e alimentos disponíveis.
          </p>
        </div>

        {!isLoading && !error && empresas.length > 0 && (
          <div className={styles.controls}>
            <button
              type="button"
              className={styles.navButton}
              onClick={() => handleScroll(-1)}
              aria-label="Empresas anteriores"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.navButton}
              onClick={() => handleScroll(1)}
              aria-label="Próximas empresas"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {isLoading && (
        <div className={styles.stateBox}>
          <Spinner size="sm" label="Carregando empresas parceiras..." />
          <span>Carregando empresas parceiras...</span>
        </div>
      )}

      {!isLoading && error && (
        <div className={styles.errorBox}>
          <p className={styles.errorText}>{error}</p>
          {onRetry && (
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              Tentar novamente
            </Button>
          )}
        </div>
      )}

      {!isLoading && !error && empresas.length === 0 && (
        <EmptyState
          icon={<Store size={32} aria-hidden="true" />}
          title="Nenhuma empresa parceira encontrada"
          description="Assim que novas empresas se cadastrarem, elas aparecerão aqui."
        />
      )}

      {!isLoading && !error && empresas.length > 0 && (
        <div ref={trackRef} className={styles.track} role="list">
          {empresas.map((empresa) => (
            <div key={empresa.id} className={styles.slide} role="listitem">
              <EmpresaCard empresa={empresa} onSelect={onSelectEmpresa} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
