import { Outlet } from 'react-router-dom';
import { AppNavbar } from '../../components/navigation/AppNavbar';
import styles from './AppLayout.module.css';

export function AppLayout() {
  return (
    <div className={styles.wrapper}>
      <AppNavbar />
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
