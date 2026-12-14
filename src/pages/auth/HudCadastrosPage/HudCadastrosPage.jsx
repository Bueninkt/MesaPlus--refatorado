import { Link } from 'react-router-dom';
import { ArrowRight, Building2, HeartHandshake, User } from 'lucide-react';
import { CadastroSplitShell } from '../CadastroSplitShell';
import styles from './HudCadastrosPage.module.css';

const PROFILE_OPTIONS = [
  {
    tipo: 'empresa',
    to: '/cadastro/empresa',
    tag: 'CNPJ / MEI',
    title: 'Empresa Doadora',
    description:
      'Cadastre excedentes de alimentos dentro da validade e conecte seu negócio à comunidade.',
    Icon: Building2,
    toneClass: 'toneSky',
  },
  {
    tipo: 'ong',
    to: '/cadastro/ong',
    tag: 'Instituição Social',
    title: 'ONG Beneficiária',
    description:
      'Encontre doações por categoria e validade e organize retiradas para sua instituição.',
    Icon: HeartHandshake,
    toneClass: 'toneMint',
  },
  {
    tipo: 'usuario',
    to: '/cadastro/usuario',
    tag: 'Pessoa Física',
    title: 'Cidadão',
    description:
      'Reserve alimentos gratuitos perto de você pelo celular e ajude a combater o desperdício.',
    Icon: User,
    toneClass: 'toneAmber',
  },
];

export function HudCadastrosPage() {
  return (
    <CadastroSplitShell
      variant="hud"
      title="Criar conta"
      subtitle="Escolha o perfil que melhor representa como você vai participar do MesaPlus."
      topRightAction={
        <Link to="/login" className={styles.topLink}>
          Entrar na conta →
        </Link>
      }
    >
      <div className={styles.list} role="list" aria-label="Perfis disponíveis para cadastro">
        {PROFILE_OPTIONS.map(({ tipo, to, tag, title, description, Icon, toneClass }) => (
          <Link
            key={tipo}
            to={to}
            className={`${styles.optionRow} ${styles[toneClass]}`}
            role="listitem"
          >
            <span className={styles.iconBox} aria-hidden="true">
              <Icon size={21} />
            </span>

            <span className={styles.optionBody}>
              <span className={styles.titleLine}>
                <span className={styles.optionTitle}>{title}</span>
                <span className={styles.roleTag}>{tag}</span>
              </span>
              <span className={styles.optionDescription}>{description}</span>
            </span>

            <span className={styles.arrowCircle} aria-hidden="true">
              <ArrowRight size={16} />
            </span>
          </Link>
        ))}
      </div>

      <div className={styles.divider} aria-hidden="true">
        <span>ou</span>
      </div>

      <Link to="/login" className={styles.secondaryLoginButton}>
        Já possui cadastro? Acessar minha conta
      </Link>
    </CadastroSplitShell>
  );
}
