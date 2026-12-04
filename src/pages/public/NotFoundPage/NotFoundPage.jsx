import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui';
import { DEFAULT_ROUTE_BY_ROLE } from '../../../config/navigation';
import { useAuth } from '../../../hooks/useAuth';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  const { isAuthenticated, role } = useAuth();
  const returnTo = isAuthenticated ? DEFAULT_ROUTE_BY_ROLE[role] || '/' : '/';
  const returnLabel = isAuthenticated ? 'Voltar para o painel' : 'Voltar para a página inicial';

  return (
    <div className={styles.container}>
      <Card
        title="404 — Página não encontrada"
        subtitle="O endereço acessado não existe ou foi movido."
      >
        <p className={styles.description}>
          Verifique se a URL está correta ou utilize o botão abaixo para retornar com segurança.
        </p>
        <div>
          <Link to={returnTo} className={styles.actionLink}>
            {returnLabel}
          </Link>
        </div>
      </Card>
    </div>
  );
}
