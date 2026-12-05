import { Link } from 'react-router-dom';
import { Building2, ChevronRight, HeartHandshake, User } from 'lucide-react';
import { Card } from '../../../components/ui';
import styles from './HudCadastrosPage.module.css';

const PROFILE_OPTIONS = [
  {
    tipo: 'usuario',
    to: '/cadastro/usuario',
    title: 'Usuário / Pessoa Física',
    description: 'Reserve alimentos disponíveis perto de você e ajude a combater o desperdício.',
    Icon: User,
  },
  {
    tipo: 'empresa',
    to: '/cadastro/empresa',
    title: 'Empresa Doadora',
    description: 'Cadastre excedentes de alimentos e conecte seu negócio a quem precisa.',
    Icon: Building2,
  },
  {
    tipo: 'ong',
    to: '/cadastro/ong',
    title: 'ONG Beneficiária',
    description: 'Encontre doações disponíveis e organize retiradas para sua instituição.',
    Icon: HeartHandshake,
  },
];

export function HudCadastrosPage() {
  return (
    <Card
      title="Crie sua conta no MesaPlus"
      subtitle="Escolha o perfil que melhor representa como você vai participar."
      footer={
        <div className={styles.footer}>
          <span>
            Já tem uma conta? <Link to="/login">Entrar</Link>
          </span>
        </div>
      }
    >
      <div className={styles.grid} role="list" aria-label="Perfis disponíveis para cadastro">
        {PROFILE_OPTIONS.map(({ tipo, to, title, description, Icon }) => (
          <Link key={tipo} to={to} className={styles.optionCard} role="listitem">
            <span className={styles.iconBox} aria-hidden="true">
              <Icon size={22} />
            </span>
            <span className={styles.optionBody}>
              <span className={styles.optionTitle}>{title}</span>
              <span className={styles.optionDescription}>{description}</span>
            </span>
            <ChevronRight size={18} className={styles.chevron} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </Card>
  );
}
