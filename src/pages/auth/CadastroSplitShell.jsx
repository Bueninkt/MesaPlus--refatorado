import { Link } from 'react-router-dom';
import cadastroIlustracao3D from '../../assets/images/cadastro-ilustracao-3d.svg';
import logoMesaPlus from '../../assets/images/logomesaplus-light.svg';
import styles from './CadastroSplitShell.module.css';

const TAGLINE_BY_VARIANT = {
  hud: 'Plataforma solidária que conecta empresas, ONGs e cidadãos contra o desperdício.',
  empresa:
    'Publique alimentos excedentes dentro da validade e conecte seu negócio à comunidade.',
  ong: 'Filtre doações por categoria e validade para abastecer sua instituição com previsibilidade.',
  usuario:
    'Encontre alimentos bons perto de você e reserve gratuitamente direto pelo celular.',
};

export function CadastroSplitShell({
  variant = 'hud',
  topRightAction,
  title,
  subtitle,
  children,
}) {
  const tagline = TAGLINE_BY_VARIANT[variant] || TAGLINE_BY_VARIANT.hud;

  const paneToneClass =
    styles[`leftPane_${variant}`] || styles.leftPane_hud;

  return (
    <section className={styles.splitCard} aria-label={title}>
      {/* ---------------- Coluna Esquerda: Painel Claro/Pastel Bevel + Ilustração 3D ---------------- */}
      <aside className={`${styles.leftPane} ${paneToneClass}`.trim()}>
        <div className={styles.leftTop}>
          <Link to="/" className={styles.leftBrand} aria-label="MesaPlus — Página inicial">
            <span className={styles.leftLogoBadge}>
              <img src={logoMesaPlus} alt="MesaPlus" className={styles.leftLogo} />
            </span>
            <span className={styles.leftBrandName}>MesaPlus</span>
          </Link>
          <p className={styles.leftTagline}>{tagline}</p>
        </div>

        <div className={styles.illustrationWrap}>
          <img
            src={cadastroIlustracao3D}
            alt=""
            aria-hidden="true"
            className={styles.illustration}
          />
        </div>

        <div className={styles.leftBottom}>
          <span>Já tem uma conta?</span>
          <Link to="/login" className={styles.leftLoginLink}>
            Entrar
          </Link>
        </div>
      </aside>

      {/* ---------------- Coluna Direita: Formulário Branco Limpo ---------------- */}
      <div className={styles.rightPane}>
        {topRightAction && <div className={styles.rightTopBar}>{topRightAction}</div>}

        <header className={styles.rightHeader}>
          <h1 className={styles.rightTitle}>{title}</h1>
          {subtitle && <p className={styles.rightSubtitle}>{subtitle}</p>}
        </header>

        <div className={styles.rightBody}>{children}</div>

        <div className={styles.mobileLoginBar}>
          <span>Já tem uma conta?</span>
          <Link to="/login" className={styles.mobileLoginLink}>
            Entrar
          </Link>
        </div>
      </div>
    </section>
  );
}
