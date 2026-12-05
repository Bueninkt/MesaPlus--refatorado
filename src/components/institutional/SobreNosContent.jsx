import {
  Building2,
  Cpu,
  Globe,
  HandHeart,
  Trash2,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import logoMesaPlus from '../../assets/images/logo-mesaplus.svg';
import styles from './SobreNosContent.module.css';

const PROBLEMAS = [
  {
    id: 'desperdicio',
    tag: 'O Desperdício',
    title: 'Alimentos perfeitamente bons',
    text: 'Toneladas de alimentos em perfeitas condições são descartados diariamente por estabelecimentos comerciais, gerando prejuízo ambiental e financeiro.',
    Icon: Trash2,
  },
  {
    id: 'fome',
    tag: 'A Fome',
    title: 'Insegurança alimentar',
    text: 'Ao mesmo tempo, milhões de pessoas e ONGs lutam para conseguir alimentos, vivendo em situação de insegurança alimentar e vulnerabilidade.',
    Icon: UtensilsCrossed,
  },
];

const PASSOS = [
  {
    numero: '01',
    title: 'Ampliar parcerias',
    text: 'Expandir o MesaPlus para novos ambientes como escolas, feiras e programas de culinária para criar uma rede de impacto massiva.',
    Icon: Users,
  },
  {
    numero: '02',
    title: 'Inteligência Artificial e IoT',
    text: 'Implementar IA e dispositivos IoT para reconhecer validades via câmera, notificando usuários sobre vencimentos e otimizando a logística de doação.',
    Icon: Cpu,
  },
  {
    numero: '03',
    title: 'Impacto global',
    text: 'Expandir para novos estados e países, tornando o MesaPlus uma ferramenta reconhecida no combate à insegurança alimentar global.',
    Icon: Globe,
  },
];

const BENEFICIOS = [
  {
    id: 'empresas',
    title: 'Para empresas',
    text: 'Reduza o desperdício, fortaleça sua marca com responsabilidade social e gerencie doações facilmente.',
    Icon: Building2,
  },
  {
    id: 'ongs',
    title: 'Para ONGs',
    text: 'Encontre doações de forma centralizada, otimize sua logística e ajude mais pessoas com menos esforço.',
    Icon: HandHeart,
  },
  {
    id: 'pessoas',
    title: 'Para pessoas',
    text: 'Acesse alimentos de qualidade gratuitamente, encontre pontos de coleta próximos e garanta sua refeição.',
    Icon: Users,
  },
];

/**
 * Bloco institucional reutilizável (Landing e SobreNosPage autenticada).
 * Expõe as âncoras #sobre-nos, #problema, #proximos-passos e #beneficios.
 */
export function SobreNosContent() {
  return (
    <div className={styles.wrapper}>
      <section id="sobre-nos" className={styles.section} aria-labelledby="sobre-nos-title">
        <div className={styles.aboutGrid}>
          <div>
            <h2 id="sobre-nos-title" className={styles.heading}>
              Sobre nós
            </h2>
            <p className={styles.lead}>
              Somos um projeto que conecta estabelecimentos, pessoas e instituições de caridade com o
              intuito de disponibilizar alimento para você, combatendo o desperdício e a fome!
            </p>
          </div>
          <img src={logoMesaPlus} alt="Logotipo MesaPlus" className={styles.aboutLogo} />
        </div>
      </section>

      <section id="problema" className={styles.section} aria-labelledby="problema-title">
        <h2 id="problema-title" className={styles.heading}>
          O problema
        </h2>
        <div className={styles.grid2}>
          {PROBLEMAS.map(({ id, tag, title, text, Icon }) => (
            <article key={id} className={styles.card} aria-labelledby={`problema-${id}-title`}>
              <Icon className={styles.icon} aria-hidden="true" />
              <span className={styles.tag}>{tag}</span>
              <h3 id={`problema-${id}-title`} className={styles.cardTitle}>
                {title}
              </h3>
              <p className={styles.cardText}>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="proximos-passos" className={styles.section} aria-labelledby="passos-title">
        <h2 id="passos-title" className={styles.heading}>
          Nossa visão de futuro
        </h2>
        <p className={styles.subheading}>
          Estamos apenas começando. Nossa visão é clara e nossos próximos passos redefinirão o combate
          ao desperdício.
        </p>
        <ol className={styles.timeline}>
          {PASSOS.map(({ numero, title, text, Icon }) => (
            <li key={numero} className={styles.step}>
              <span className={styles.stepNumber} aria-hidden="true">
                {numero}
              </span>
              <Icon className={styles.icon} aria-hidden="true" />
              <div>
                <h3 className={styles.cardTitle}>{title}</h3>
                <p className={styles.cardText}>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="beneficios" className={styles.section} aria-labelledby="beneficios-title">
        <h2 id="beneficios-title" className={styles.heading}>
          Vantagens para todos
        </h2>
        <div className={styles.grid3}>
          {BENEFICIOS.map(({ id, title, text, Icon }) => (
            <article key={id} className={styles.card} aria-labelledby={`beneficio-${id}-title`}>
              <Icon className={styles.icon} aria-hidden="true" />
              <h3 id={`beneficio-${id}-title`} className={styles.cardTitle}>
                {title}
              </h3>
              <p className={styles.cardText}>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
