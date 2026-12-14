import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { toast } from 'sonner';
import logoMesaPlus from '../../assets/images/logomesaplus-light.svg';
import { DEFAULT_ROUTE_BY_ROLE, NAV_ITEMS_BY_ROLE, ROLE_LABELS } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';
import { SafeImage } from '../ui';
import styles from './AppNavbar.module.css';

export function AppNavbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [openPath, setOpenPath] = useState(null);
  const drawerOpen = openPath === location.pathname;
  const setDrawerOpen = (valueOrUpdater) => {
    setOpenPath((prev) => {
      const currentOpen = prev === location.pathname;
      const nextOpen =
        typeof valueOrUpdater === 'function' ? valueOrUpdater(currentOpen) : valueOrUpdater;
      return nextOpen ? location.pathname : null;
    });
  };

  const navItems = NAV_ITEMS_BY_ROLE[role] || [];
  const homeRoute = DEFAULT_ROUTE_BY_ROLE[role] || '/';
  const roleLabel = ROLE_LABELS[role] || role;

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenPath(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  const handleLogout = async () => {
    setDrawerOpen(false);
    await logout();
    toast.success('Sessão encerrada com sucesso.');
    navigate('/login', { replace: true });
  };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={homeRoute} className={styles.brand} aria-label="MesaPlus — Página inicial">
          <span className={styles.logoBadge}>
            <img src={logoMesaPlus} alt="MesaPlus" className={styles.logo} />
          </span>
          <span className={styles.brandText}>MesaPlus</span>
        </Link>

        <nav className={styles.navDesktop} aria-label="Navegação principal">
          <ul className={styles.navList}>
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/app/empresa/alimentos'}
                  className={({ isActive }) =>
                    isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actionsDesktop}>
          {user && (
            <Link
              to="/app/perfil"
              className={styles.userBadge}
              title={`${user.nome} (${user.email})`}
            >
              <SafeImage
                src={user.foto?.url}
                alt=""
                fallbackType="avatar"
                eager
                className={styles.userAvatar}
              />
              <span className={styles.statusDot} aria-hidden="true" />
              <span className={styles.userName}>{user.nome}</span>
              <span className={styles.roleTag}>{roleLabel}</span>
            </Link>
          )}

          <button type="button" onClick={handleLogout} className={styles.logoutButton}>
            <LogOut size={15} aria-hidden="true" />
            <span className={styles.logoutLabel}>Sair</span>
          </button>
        </div>

        <button
          type="button"
          className={styles.menuToggle}
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-expanded={drawerOpen}
          aria-controls="app-mobile-drawer"
          aria-label={drawerOpen ? 'Fechar menu principal' : 'Abrir menu principal'}
        >
          {drawerOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {drawerOpen && (
        <>
          <div
            className={styles.drawerBackdrop}
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div id="app-mobile-drawer" className={styles.mobileDrawer}>
            <div className={styles.drawerHeader}>
              <div className={styles.brand}>
                <span className={styles.logoBadge}>
                  <img src={logoMesaPlus} alt="MesaPlus" className={styles.logo} />
                </span>
                <span className={styles.brandText}>MesaPlus</span>
              </div>
              <button
                type="button"
                className={styles.drawerClose}
                onClick={() => setDrawerOpen(false)}
                aria-label="Fechar menu"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {user && (
              <div className={styles.drawerUserCard}>
                <SafeImage
                  src={user.foto?.url}
                  alt=""
                  fallbackType="avatar"
                  eager
                  className={styles.drawerAvatar}
                />
                <div className={styles.drawerUserMeta}>
                  <div className={styles.drawerNameRow}>
                    <span className={styles.statusDot} aria-hidden="true" />
                    <strong className={styles.drawerUserName}>{user.nome}</strong>
                  </div>
                  <span className={styles.drawerUserEmail}>{user.email}</span>
                </div>
                <span className={styles.roleTag}>{roleLabel}</span>
              </div>
            )}

            <nav aria-label="Navegação principal móvel">
              <ul className={styles.drawerNavList}>
                {navItems.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/app/empresa/alimentos'}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) =>
                        isActive
                          ? `${styles.drawerNavLink} ${styles.drawerNavLinkActive}`
                          : styles.drawerNavLink
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <button type="button" onClick={handleLogout} className={styles.drawerLogout}>
              <LogOut size={16} aria-hidden="true" />
              <span>Sair da conta</span>
            </button>
          </div>
        </>
      )}
    </header>
  );
}
