import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SobreNosContent } from '../../../components/institutional/SobreNosContent';
import styles from './LandingPage.module.css';

export function LandingPage() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash, location.key]);

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <h1 id="hero-title" className={styles.heroTitle}>
          Mesa+
        </h1>
        <p className={styles.heroSubtitle}>Combatendo o desperdício e a fome!</p>
        <p className={styles.heroText}>
          O MesaPlus conecta empresas doadoras a ONGs e pessoas para que alimentos em boas condições
          cheguem a quem precisa, em vez de irem para o lixo.
        </p>
        <div className={styles.actions}>
          <Link to="/cadastro" className={styles.primaryCta}>
            Quero me cadastrar
          </Link>
          <Link to="/login" className={styles.secondaryCta}>
            Já tenho conta
          </Link>
        </div>
      </section>

      <SobreNosContent />

      <section className={styles.ctaBanner} aria-labelledby="cta-title">
        <h2 id="cta-title" className={styles.ctaTitle}>
          Faça parte dessa mesa
        </h2>
        <p className={styles.ctaText}>
          Empresas, ONGs e pessoas: cadastre-se gratuitamente e ajude a transformar desperdício em
          refeição.
        </p>
        <div className={styles.actions}>
          <Link to="/cadastro" className={styles.primaryCta}>
            Cadastrar-se
          </Link>
          <Link to="/login" className={styles.secondaryCta}>
            Entrar
          </Link>
        </div>
      </section>
    </div>
  );
}
