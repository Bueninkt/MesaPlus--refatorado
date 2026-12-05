import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';
import logoMesaPlus from '../../assets/images/logo-mesaplus.svg';
import placeholderAvatar from '../../assets/images/placeholder-avatar.svg';
import { DEFAULT_ROUTE_BY_ROLE, NAV_ITEMS_BY_ROLE, ROLE_LABELS } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';
import styles from './AppNavbar.module.css';

export function AppNavbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = NAV_ITEMS_BY_ROLE[role] || [];
  const homeRoute = DEFAULT_ROUTE_BY_ROLE[role] || '/';
  const roleLabel = ROLE_LABELS[role] || role;

  const handleLogout = async () => {
    await logout();
    toast.success('Sessão encerrada com sucesso.');
    navigate('/login', { replace: true });
  };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={homeRoute} className={styles.brand} aria-label="MesaPlus — Página inicial">
          <img src={logoMesaPlus} alt="MesaPlus" className={styles.logo} />
        </Link>

        <nav className={styles.nav} aria-label="Navegação principal">
          <ul className={styles.navList}>
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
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

        <div className={styles.actions}>
          {user && (
            <div className={styles.userBadge} title={user.email}>
              <img
                src={user.foto?.url || placeholderAvatar}
                alt=""
                className={styles.userAvatar}
              />
              <span className={styles.userName}>{user.nome}</span>
              <span className={styles.roleTag}>{roleLabel}</span>
            </div>
          )}

          <button type="button" onClick={handleLogout} className={styles.logoutButton}>
            <LogOut size={16} aria-hidden="true" />
            <span>Sair</span>
          </button>
        </div>
      </div>
    </header>
  );
}
