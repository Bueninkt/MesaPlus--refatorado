import { Link } from 'react-router-dom';
import { ArrowRight, Building2, HeartHandshake, User } from 'lucide-react';
import { Badge, Card } from '../../../components/ui';
import styles from './HudCadastrosPage.module.css';

const PROFILE_OPTIONS = [
  {
    tipo: 'empresa',
    to: '/cadastro/empresa',
    tag: 'CNPJ / MEI',
    title: 'Empresa Doadora',
    description:
      'Cadastre excedentes de alimentos dentro da validade e conecte seu negócio a quem precisa.',
    Icon: Building2,
    toneClass: 'cardSky',
  },
  {
    tipo: 'ong',
    to: '/cadastro/ong',
    tag: 'Instituição Social',
    title: 'ONG Beneficiária',
    description:
      'Encontre doações disponíveis por categoria e validade e organize retiradas para sua instituição.',
    Icon: HeartHandshake,
    toneClass: 'cardMint',
  },
  {
    tipo: 'usuario',
    to: '/cadastro/usuario',
    tag: 'Pessoa Física',
    title: 'Usuário / Cidadão',
    description:
      'Reserve alimentos gratuitos perto de você pelo celular e ajude a combater o desperdício.',
    Icon: User,
    toneClass: 'cardAmber',
  },
];

export function HudCadastrosPage() {
  return (
    <Card
      variant="auth"
      padding="lg"
      headerBadge={<Badge variant="mint">Cadastro Gratuito</Badge>}
      title="Crie sua conta no MesaPlus"
      subtitle="Escolha o perfil que melhor representa como você vai participar da rede solidária."
      footer={
        <div className={styles.footer}>
          <span>
            Já possui cadastro?{' '}
            <Link to="/login" className={styles.loginLink}>
              Entrar na minha conta
            </Link>
          </span>
        </div>
      }
    >
      <div className={styles.grid} role="list" aria-label="Perfis disponíveis para cadastro">
        {PROFILE_OPTIONS.map(({ tipo, to, tag, title, description, Icon, toneClass }) => (
          <Link
            key={tipo}
            to={to}
            className={`${styles.optionCard} ${styles[toneClass]}`}
            role="listitem"
          >
            <div className={styles.cardTop}>
              <span className={styles.iconBox} aria-hidden="true">
                <Icon size={22} />
              </span>
              <span className={styles.rolePill}>{tag}</span>
            </div>

            <div className={styles.optionBody}>
              <span className={styles.optionTitle}>{title}</span>
              <span className={styles.optionDescription}>{description}</span>
            </div>

            <span className={styles.ctaRow}>
              <span>Continuar cadastro</span>
              <ArrowRight size={16} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </Card>
  );
}
