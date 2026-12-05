import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './Pagination.module.css';

export function Pagination({ page, totalPages, onPageChange, disabled = false }) {
  if (!totalPages || totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className={styles.nav} aria-label="Paginação">
      <button
        type="button"
        className={styles.control}
        onClick={() => onPageChange?.(page - 1)}
        disabled={disabled || page <= 1}
        aria-label="Página anterior"
      >
        <ChevronLeft size={16} aria-hidden="true" />
        <span>Anterior</span>
      </button>

      <div className={styles.pages}>
        {pages.map((pageNumber) => {
          const isCurrent = pageNumber === page;
          return (
            <button
              key={pageNumber}
              type="button"
              className={`${styles.pageButton} ${isCurrent ? styles.active : ''}`.trim()}
              onClick={() => onPageChange?.(pageNumber)}
              disabled={disabled || isCurrent}
              aria-current={isCurrent ? 'page' : undefined}
              aria-label={`Ir para página ${pageNumber}`}
            >
              {pageNumber}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={styles.control}
        onClick={() => onPageChange?.(page + 1)}
        disabled={disabled || page >= totalPages}
        aria-label="Próxima página"
      >
        <span>Próxima</span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}
