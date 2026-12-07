import { SobreNosContent } from '../../../components/institutional/SobreNosContent';
import { Badge } from '../../../components/ui';
import styles from './SobreNosPage.module.css';

export function SobreNosPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Badge variant="mint">Institucional MesaPlus</Badge>
        <h1 className={styles.title}>Sobre Nós</h1>
        <p className={styles.subtitle}>
          Conheça o propósito, a arquitetura solidária e os próximos passos da rede MesaPlus.
        </p>
      </header>

      <SobreNosContent variant="app" />
    </div>
  );
}
