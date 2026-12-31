import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HeroDeviceStage } from '../../../components/institutional/HeroDeviceStage';
import {
  SobreNosBentoSection,
  SobreNosFutureSection,
  SobreNosIntroSection,
  SobreNosSecurityBanner,
} from '../../../components/institutional/SobreNosContent';
import { SafeImage } from '../../../components/ui';
import { LANDING_MEDIA } from '../../../config/mediaPresets';
import { DEFAULT_ROUTE_BY_ROLE } from '../../../config/navigation';
import { useAuth } from '../../../hooks/useAuth';
import styles from './LandingPage.module.css';

const MARQUEE_PARTNERS = [
  { name: 'Padaria & Empório Vila Verde', dotTone: 'brand' },
  { name: 'Hortifrúti Terra Boa', dotTone: 'mint' },
  { name: 'Instituto Mão Amiga', dotTone: 'brand' },
  { name: 'Laticínios Serra Azul', dotTone: 'amber' },
  { name: 'Empório Grão Natural', dotTone: 'brand' },
  { name: 'Cozinha Solidária Esperança', dotTone: 'mint' },
];

const UNIFIED_ROLES = [
  {
    tipo: 'empresa',
    number: '01',
    badge: 'Empresas Doadoras',
    badgeTone: 'ink',
    to: '/cadastro/empresa',
    title: 'Publique excedentes em menos de 1 minuto.',
    description:
      'Cadastre peso, quantidade, categorias e foto comprimida do lote. Edite ou remova em tempo real sem perder o controle do estoque.',
    cta: 'Cadastrar Empresa Doadora →',
    ctaTone: 'dark',
    toneClass: 'roleSky',
  },
  {
    tipo: 'ong',
    number: '02',
    badge: 'ONGs & Instituições',
    badgeTone: 'brand',
    to: '/cadastro/ong',
    title: 'Reserve volumes com previsibilidade.',
    description:
      'Combine filtros por categoria, empresa parceira e validade. Favorite doadores recorrentes e acompanhe todas as retiradas em um só lugar.',
    cta: 'Cadastrar ONG Beneficiária →',
    ctaTone: 'brand',
    toneClass: 'roleMint',
  },
  {
    tipo: 'usuario',
    number: '03',
    badge: 'Cidadãos & Famílias',
    badgeTone: 'terracotta',
    to: '/cadastro/usuario',
    title: 'Encontre alimentos perto de você.',
    description:
      'A mesma interface limpa e acessível no celular ou computador: busque itens disponíveis hoje, reserve com um toque e retire no local.',
    cta: 'Cadastrar como Cidadão →',
    ctaTone: 'outline',
    toneClass: 'roleAmber',
  },
];

const FAQ_STEPS = [
  {
    id: 'faq-0',
    question: '1. Cadastro validado por perfil (Empresa, ONG ou Cidadão)',
    answer:
      'Validação real de dígitos verificadores de CPF e CNPJ/MEI, máscaras automáticas e contas independentes por perfil, com recuperação de senha guiada em 3 etapas.',
  },
  {
    id: 'faq-1',
    question: '2. Publicação rápida com compressão inteligente de fotos',
    answer:
      'As imagens são otimizadas automaticamente antes do envio no padrão Cloudinary, garantindo carregamento rápido mesmo em redes móveis 4G limitadas.',
  },
  {
    id: 'faq-2',
    question: '3. Reserva atômica e estorno automático de estoque',
    answer:
      'Nunca há dupla reserva do mesmo lote: ao confirmar um pedido o saldo cai na hora, e se houver cancelamento ele retorna imediatamente para outra ONG aproveitar.',
  },
  {
    id: 'faq-3',
    question: '4. Zero custo para doar ou receber alimentos',
    answer:
      'O MesaPlus é uma iniciativa voltada ao impacto social e ambiental. Supermercados, padarias, ONGs e famílias utilizam a plataforma gratuitamente.',
  },
];

const TESTIMONIALS = [
  {
    id: 'dep-padaria',
    initials: 'PV',
    avatarTone: 'sky',
    quote:
      '"Antes perdíamos pães e bolos fresquinhos toda noite porque não tínhamos tempo de ligar para várias instituições. Hoje publicamos no MesaPlus em 30 segundos e a ONG retira antes de fecharmos."',
    author: 'Padaria Vila Verde',
    meta: 'Empresa Doadora · Centro',
  },
  {
    id: 'dep-ong',
    initials: 'IM',
    avatarTone: 'mint',
    quote:
      '"Os filtros combinados por categoria e validade facilitaram muito o planejamento da nossa cozinha solidária. Sabemos exatamente quantos quilos vamos retirar antes mesmo de sair com a van."',
    author: 'Instituto Mão Amiga',
    meta: 'ONG Parceira · 120 famílias/semana',
  },
  {
    id: 'dep-usuario',
    initials: 'MS',
    avatarTone: 'amber',
    quote:
      '"Uso direto pelo celular. É super simples de entender, não trava e sempre encontro hortifrúti fresco perto de casa. Me sinto acolhida usando o aplicativo."',
    author: 'Mariana Silva',
    meta: 'Cidadã · Pessoa Física',
  },
];

export function LandingPage() {
  const location = useLocation();
  const { isAuthenticated, role } = useAuth();
  const [openFaqId, setOpenFaqId] = useState(FAQ_STEPS[0].id);

  useEffect(() => {
    if (!location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash, location.key]);

  function handleToggleAccordion(id) {
    setOpenFaqId((prev) => (prev === id ? '' : id));
  }

  const primaryAppRoute = isAuthenticated ? DEFAULT_ROUTE_BY_ROLE[role] || '/app/catalogo' : '/cadastro';

  return (
    <div className={styles.page}>
      {/* ---------------- Seção 1: Hero Centralizado Bevel + Palco + Marquee ---------------- */}
      <section id="top" className={styles.heroSection} aria-labelledby="hero-title">
        <div className={styles.heroInner}>
          <div className={styles.heroPill}>
            <span className={styles.heroPillDot} aria-hidden="true" />
            <span>Conexão inteligente contra o desperdício alimentar</span>
          </div>

          <h1 id="hero-title" className={styles.heroTitle}>
            Alimentos bons na mesa de quem precisa.
          </h1>

          <p className={styles.heroSubtitle}>
            Conectamos supermercados, padarias e produtores com excedentes próprios para consumo a
            ONGs e famílias em tempo real — simples, rastreável e sem desperdício.
          </p>

          <div className={styles.heroActions}>
            <Link to={primaryAppRoute} className={styles.primaryCta}>
              {isAuthenticated ? 'Acessar Meu Painel' : 'Explorar Catálogo'}
            </Link>
            <Link
              to={isAuthenticated ? '/app/perfil' : '/cadastro/empresa'}
              className={styles.secondaryCta}
            >
              {isAuthenticated ? 'Meu Perfil' : 'Sou Empresa Doadora'}
            </Link>
          </div>

          <HeroDeviceStage />

          <div className={styles.marqueePill} aria-label="Parceiros conectados ao MesaPlus">
            <div className={styles.marqueeTrack}>
              {[...MARQUEE_PARTNERS, ...MARQUEE_PARTNERS].map((partner, idx) => {
                const dotClass =
                  partner.dotTone === 'mint'
                    ? styles.dotMint
                    : partner.dotTone === 'amber'
                      ? styles.dotAmber
                      : styles.dotBrand;

                return (
                  <span key={`${partner.name}-${idx}`} className={styles.marqueeItem}>
                    <span className={`${styles.marqueeDot} ${dotClass}`} aria-hidden="true" />
                    <span>{partner.name}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Seção 2: #sobre-nos (4 métricas + 5 cards fotográficos) ---------------- */}
      <SobreNosIntroSection variant="public" />

      {/* ---------------- Seção 3: Os 3 Perfis Unificados ---------------- */}
      <section className={styles.rolesSection} aria-labelledby="perfis-title">
        <div className={styles.container}>
          <div className={styles.sectionHeaderCenter}>
            <h2 id="perfis-title" className={styles.sectionTitle}>
              Uma plataforma, três papéis em sintonia.
            </h2>
            <p className={styles.sectionSubtitle}>
              Cada perfil entra em uma experiência limpa e direcionada — sem menus confusos ou telas
              duplicadas.
            </p>
          </div>

          <div className={styles.rolesGrid}>
            {UNIFIED_ROLES.map((item) => {
              const badgeToneClass =
                item.badgeTone === 'brand'
                  ? styles.roleBadgeBrand
                  : item.badgeTone === 'terracotta'
                    ? styles.roleBadgeTerracotta
                    : styles.roleBadgeInk;

              const ctaToneClass =
                item.ctaTone === 'brand'
                  ? styles.roleCtaBrand
                  : item.ctaTone === 'outline'
                    ? styles.roleCtaOutline
                    : styles.roleCtaDark;

              return (
                <article key={item.tipo} className={`${styles.roleCard} ${styles[item.toneClass]}`}>
                  <div>
                    <div className={styles.roleMetaRow}>
                      <span className={`${styles.roleBadge} ${badgeToneClass}`}>{item.badge}</span>
                      <span className={styles.roleNumber} aria-hidden="true">
                        {item.number}
                      </span>
                    </div>
                    <h3 className={styles.roleTitle}>{item.title}</h3>
                    <p className={styles.roleDescription}>{item.description}</p>
                  </div>

                  <div className={styles.roleFooter}>
                    <Link to={item.to} className={`${styles.roleCta} ${ctaToneClass}`}>
                      {item.cta}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- Seção 4: 3 Bento Cards Pastéis (#problema e #beneficios) ---------------- */}
      <SobreNosBentoSection variant="public" />

      {/* ---------------- Seção 5: #proximos-passos Escuro (#1F2025 + 4 glass cards) ---------------- */}
      <SobreNosFutureSection variant="public" />

      {/* ---------------- Seção 6: Como Funciona & Accordion Interativo ---------------- */}
      <section className={styles.howSection} aria-labelledby="como-funciona-title">
        <div className={styles.howContainer}>
          <div className={styles.howGrid}>
            <div className={styles.howLeft}>
              <div>
                <span className={styles.howEyebrow}>Simples do início ao fim</span>
                <h2 id="como-funciona-title" className={styles.howTitle}>
                  E isso é só o começo.
                </h2>
                <p className={styles.howLead}>
                  Cada detalhe do fluxo foi pensado para economizar tempo de quem doa e garantir
                  respeito a quem recebe.
                </p>
              </div>

              <div className={styles.accordionList}>
                {FAQ_STEPS.map((item) => {
                  const isOpen = openFaqId === item.id;
                  const panelId = `${item.id}-panel`;
                  return (
                    <div key={item.id} className={styles.accordionItem}>
                      <h3 className={styles.accordionHeading}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => handleToggleAccordion(item.id)}
                          className={styles.accordionTrigger}
                        >
                          <span>{item.question}</span>
                          <span
                            aria-hidden="true"
                            className={isOpen ? styles.accordionSignOpen : styles.accordionSign}
                          >
                            {isOpen ? '−' : '+'}
                          </span>
                        </button>
                      </h3>
                      <div
                        id={panelId}
                        role="region"
                        hidden={!isOpen}
                        className={styles.accordionPanel}
                      >
                        <p>{item.answer}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={styles.howRight}>
              <div className={styles.howVisualCard}>
                <div className={styles.howImageFrame}>
                  <SafeImage
                    src={LANDING_MEDIA.howItWorks.url}
                    alt={LANDING_MEDIA.howItWorks.alt}
                    className={styles.howImage}
                  />
                </div>
                <div className={styles.howStatusGrid}>
                  <div className={styles.howStatusBox}>
                    <p className={styles.howStatusLabel}>Status do Lote</p>
                    <p className={styles.howStatusValueBrand}>Verificado e dentro da validade ✓</p>
                  </div>
                  <div className={styles.howStatusBox}>
                    <p className={styles.howStatusLabel}>Coleta Média</p>
                    <p className={styles.howStatusValue}>Retirada no mesmo dia</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Seção 7: Banner Escuro Segurança Alimentar & Privacidade ---------------- */}
      <SobreNosSecurityBanner variant="public" />

      {/* ---------------- Seção 8: Depoimentos da Comunidade (3 Colunas) ---------------- */}
      <section className={styles.voicesSection} aria-labelledby="vozes-title">
        <div className={styles.container}>
          <div className={styles.sectionHeaderCenter}>
            <h2 id="vozes-title" className={styles.sectionTitle}>
              Feito com cuidado. Usado por quem transforma realidades.
            </h2>
            <p className={styles.sectionSubtitle}>
              Veja como doadores e beneficiários utilizam o MesaPlus no dia a dia.
            </p>
          </div>

          <div className={styles.voicesGrid}>
            {TESTIMONIALS.map((item) => {
              const avatarClass =
                item.avatarTone === 'mint'
                  ? styles.avatarMint
                  : item.avatarTone === 'amber'
                    ? styles.avatarAmber
                    : styles.avatarSky;

              return (
                <article key={item.id} className={styles.voiceCard}>
                  <div>
                    <div className={styles.stars} aria-label="Avaliação 5 de 5 estrelas">
                      ★★★★★
                    </div>
                    <p className={styles.voiceQuote}>{item.quote}</p>
                  </div>

                  <div className={styles.voiceFooter}>
                    <span className={`${styles.voiceAvatar} ${avatarClass}`} aria-hidden="true">
                      {item.initials}
                    </span>
                    <div>
                      <p className={styles.voiceAuthor}>{item.author}</p>
                      <p className={styles.voiceMeta}>{item.meta}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- Seção 9: CTA Final Editorial ---------------- */}
      <section className={styles.finalCtaSection} aria-labelledby="cta-title">
        <div className={styles.finalCtaWrap}>
          <div className={styles.finalCtaCard}>
            <span className={styles.finalCtaPill}>Comece gratuitamente</span>
            <h2 id="cta-title" className={styles.finalCtaTitle}>
              Pronto quando você estiver.
            </h2>
            <p className={styles.finalCtaText}>
              Explore o catálogo solidário agora mesmo ou crie sua conta gratuita para doar ou
              reservar alimentos no MesaPlus.
            </p>
            <div className={styles.finalCtaActions}>
              <Link to={primaryAppRoute} className={styles.finalPrimaryCta}>
                {isAuthenticated ? 'Abrir Meu Painel' : 'Criar Conta Gratuita'}
              </Link>
              <Link to={isAuthenticated ? '/app/perfil' : '/login'} className={styles.finalSecondaryCta}>
                {isAuthenticated ? 'Meu Perfil' : 'Entrar na Minha Conta'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
