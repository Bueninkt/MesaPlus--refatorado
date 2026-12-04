import { Link, Outlet, useLocation } from 'react-router-dom';
import logoMesaPlus from '../../assets/images/logo-mesaplus.svg';
import { DEFAULT_ROUTE_BY_ROLE, PUBLIC_NAV_LINKS } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';
import styles from './PublicLayout.module.css';

export function PublicLayout() {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand} aria-label="MesaPlus — Início">
            <img src={logoMesaPlus} alt="MesaPlus" className={styles.logo} />
          </Link>

          <nav className={styles.nav} aria-label="Navegação institucional">
            <ul className={styles.navList}>
              {PUBLIC_NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={isHome ? item.href : `/${item.href}`}
                    className={styles.navLink}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.actions}>
            {isAuthenticated ? (
              <Link
                to={DEFAULT_ROUTE_BY_ROLE[role] || '/'}
                className={styles.primaryAction}
              >
                Acessar Painel
              </Link>
            ) : (
              <>
                <Link to="/login" className={styles.secondaryAction}>
                  Entrar
                </Link>
                <Link to="/cadastro" className={styles.primaryAction}>
                  Cadastrar-se
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.footerText}>
            MesaPlus — Conectando estabelecimentos, ONGs e pessoas para combater o desperdício de alimentos.
          </p>
        </div>
      </footer>
    </div>
  );
}
