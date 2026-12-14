import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import logoMesaPlus from '../../assets/images/logomesaplus-light.svg';
import { DEFAULT_ROUTE_BY_ROLE, PUBLIC_NAV_LINKS } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';
import styles from './PublicLayout.module.css';

export function PublicLayout() {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const routeKey = `${location.pathname}${location.hash}`;
  const [openRouteKey, setOpenRouteKey] = useState(null);
  const mobileMenuOpen = openRouteKey === routeKey;
  const setMobileMenuOpen = (valueOrUpdater) => {
    setOpenRouteKey((prev) => {
      const currentOpen = prev === routeKey;
      const nextOpen =
        typeof valueOrUpdater === 'function' ? valueOrUpdater(currentOpen) : valueOrUpdater;
      return nextOpen ? routeKey : null;
    });
  };

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenRouteKey(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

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

          <nav className={styles.navDesktop} aria-label="Navegação institucional">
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

          <div className={styles.actionsDesktop}>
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

          <button
            type="button"
            className={styles.menuToggle}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="public-mobile-menu"
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
          >
            {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div id="public-mobile-menu" className={styles.mobileDrawer}>
            <nav aria-label="Navegação institucional móvel">
              <ul className={styles.mobileNavList}>
                {PUBLIC_NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={isHome ? item.href : `/${item.href}`}
                      className={styles.mobileNavLink}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.mobileActions}>
              {isAuthenticated ? (
                <Link
                  to={DEFAULT_ROUTE_BY_ROLE[role] || '/'}
                  className={styles.primaryActionFull}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Acessar Painel
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={styles.secondaryActionFull}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Entrar
                  </Link>
                  <Link
                    to="/cadastro"
                    className={styles.primaryActionFull}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Cadastrar-se
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrandBlock}>
            <Link to="/" className={styles.brand} aria-label="MesaPlus — Início">
              <span className={styles.logoBadge}>
                <img src={logoMesaPlus} alt="MesaPlus" className={styles.logo} />
              </span>
              <span className={styles.brandText}>MesaPlus</span>
            </Link>
            <p className={styles.footerTagline}>
              Reduzindo o desperdício e conectando comunidades.
            </p>
          </div>

          <nav className={styles.footerNav} aria-label="Links do rodapé">
            {PUBLIC_NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={isHome ? item.href : `/${item.href}`}
                className={styles.footerLink}
              >
                {item.label}
              </a>
            ))}
            <Link to="/login" className={styles.footerLink}>
              Entrar
            </Link>
            <Link to="/cadastro" className={styles.footerLink}>
              Cadastrar-se
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
