import { Link, Outlet, useLocation } from 'react-router-dom';
import logoMesaPlus from '../../assets/images/logomesaplus-light.svg';
import { DEFAULT_ROUTE_BY_ROLE } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';
import styles from './AuthLayout.module.css';

function resolveContextAction(pathname, isAuthenticated, role) {
  if (pathname.startsWith('/recuperar-senha') && isAuthenticated) {
    return {
      to: DEFAULT_ROUTE_BY_ROLE[role] || '/',
      label: 'Voltar ao painel',
    };
  }

  if (pathname.startsWith('/cadastro')) {
    return {
      to: '/login',
      label: 'Entrar',
    };
  }

  if (pathname.startsWith('/recuperar-senha')) {
    return {
      to: '/login',
      label: 'Voltar ao login',
    };
  }

  return {
    to: '/cadastro',
    label: 'Cadastrar-se',
  };
}

export function AuthLayout({ wide = false }) {
  const { pathname } = useLocation();
  const { isAuthenticated, role } = useAuth();
  const contextAction = resolveContextAction(pathname, isAuthenticated, role);

  const isHudCadastro = wide || pathname === '/cadastro';
  const isCadastroForm = pathname.startsWith('/cadastro/');

  const contentClass = [
    styles.content,
    isHudCadastro ? styles.contentWide : isCadastroForm ? styles.contentMedium : styles.contentNarrow,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand} aria-label="MesaPlus — Início">
            <span className={styles.logoBadge}>
              <img src={logoMesaPlus} alt="MesaPlus" className={styles.logo} />
            </span>
            <span className={styles.brandText}>MesaPlus</span>
          </Link>

          <Link to={contextAction.to} className={styles.contextLink}>
            {contextAction.label}
          </Link>
        </div>
      </header>

      <main className={styles.main}>
        <div className={contentClass}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
