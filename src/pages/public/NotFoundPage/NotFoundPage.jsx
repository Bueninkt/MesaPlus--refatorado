import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { DEFAULT_ROUTE_BY_ROLE } from '../../../config/navigation';
import { useAuth } from '../../../hooks/useAuth';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  const { isAuthenticated, role } = useAuth();
  const returnTo = isAuthenticated ? DEFAULT_ROUTE_BY_ROLE[role] || '/' : '/';
  const returnLabel = isAuthenticated ? 'Voltar para o painel' : 'Voltar para a página inicial';

  return (
    <section className={styles.page} aria-labelledby="not-found-title">
      <div className={styles.card}>
        <span className={styles.code} aria-hidden="true">
          404
        </span>
        <h1 id="not-found-title" className={styles.title}>
          Página não encontrada
        </h1>
        <p className={styles.description}>
          O endereço acessado não existe ou foi movido. Utilize o botão abaixo para retornar com
          segurança à plataforma MesaPlus.
        </p>
        <Link to={returnTo} className={styles.actionPill}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{returnLabel}</span>
        </Link>
      </div>
    </section>
  );
}
