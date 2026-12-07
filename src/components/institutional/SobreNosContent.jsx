import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { LANDING_MEDIA } from '../../config/mediaPresets';
import {
  Card,
  CardContent,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  SafeImage,
} from '../ui';
import styles from './SobreNosContent.module.css';

const IMPACT_METRICS = [
  { value: '18,4 t', label: 'Alimentos resgatados', highlight: false },
  { value: '42+', label: 'Empresas doadoras ativas', highlight: true },
  { value: '26', label: 'ONGs e cozinhas parceiras', highlight: false },
  { value: '< 2h', label: 'Tempo médio até a reserva', highlight: false },
];

const GALLERY_STORIES = [
  {
    badge: 'Padarias',
    badgeTone: 'glass',
    caption: 'Fornadas do dia doadas no fim do expediente',
  },
  {
    badge: 'Hortifrúti',
    badgeTone: 'mint',
    caption: 'Frutas e legumes frescos fora do padrão estético',
  },
  {
    badge: 'ONGs',
    badgeTone: 'glass',
    caption: 'Triagem rápida e coleta coordenada por bairro',
  },
  {
    badge: 'Cozinhas',
    badgeTone: 'amber',
    caption: 'Refeições nutritivas preparadas todos os dias',
  },
  {
    badge: 'Famílias',
    badgeTone: 'glass',
    caption: 'Acesso digno e sem burocracia a alimentos bons',
  },
];

const ROADMAP_ITEMS = [
  {
    code: '01 · ATIVO NA V2',
    codeTone: 'mint',
    title: 'Controle Inteligente de Validade',
    description:
      'Monitoramento dinâmico das datas de vencimento com alertas visuais para lotes próximos e bloqueio automático de itens expirados.',
    status: 'Em Produção',
    statusActive: true,
  },
  {
    code: '02 · VISÃO COMPUTACIONAL & IOT',
    codeTone: 'sky',
    title: 'Leitura de Validade por Câmera',
    description:
      'Reconhecimento óptico de rótulos e embalagens no momento do cadastro para acelerar a triagem em grandes redes varejistas.',
    status: 'Em Pesquisa',
    statusActive: false,
  },
  {
    code: '03 · LOGÍSTICA COLABORATIVA',
    codeTone: 'amber',
    title: 'Roteirização de Coletas por Bairro',
    description:
      'Agrupamento de retiradas próximas para que ONGs otimizem deslocamentos e transporte refrigerado.',
    status: 'Planejado',
    statusActive: false,
  },
  {
    code: '04 · TRANSPARÊNCIA ESG',
    codeTone: 'mint',
    title: 'Relatórios de Impacto Ambiental',
    description:
      'Cálculo automático de quilos evitados em aterros e emissão de CO₂ reduzida por empresa parceira.',
    status: 'Planejado',
    statusActive: false,
  },
];

const SECURITY_PILLS = [
  { label: 'Bloqueio automático de vencidos', highlight: true },
  { label: 'Validação real de CPF & CNPJ', highlight: false },
  { label: 'Sessão protegida por perfil', highlight: false },
];

export function SobreNosIntroSection({ variant = 'public' }) {
  const isApp = variant === 'app';

  return (
    <section
      id="sobre-nos"
      className={`${styles.introSection} ${isApp ? styles.sectionApp : ''}`.trim()}
      aria-labelledby="sobre-nos-title"
    >
      <div className={styles.container}>
        <div className={styles.centeredHeader}>
          <span className={styles.sectionPill}>Sobre o MesaPlus</span>
          <h2 id="sobre-nos-title" className={styles.sectionTitle}>
            Mais de 18 toneladas de alimentos bons reconectadas à comunidade.
          </h2>
          <p className={styles.sectionLead}>
            Nascemos para construir uma ponte digital direta, gratuita e transparente entre quem
            produz ou comercializa alimentos e quem transforma cada quilo em dignidade à mesa.
          </p>
        </div>

        <div className={styles.metricsGrid} role="list" aria-label="Números de impacto do MesaPlus">
          {IMPACT_METRICS.map((item) => (
            <div key={item.label} className={styles.metricCard} role="listitem">
              <p
                className={`${styles.metricValue} ${item.highlight ? styles.metricValueBrand : ''}`.trim()}
              >
                {item.value}
              </p>
              <p className={styles.metricLabel}>{item.label}</p>
            </div>
          ))}
        </div>

        <div className={styles.galleryCarouselWrap}>
          <Carousel aria-label="Galeria comunitária MesaPlus">
            <CarouselContent className={styles.galleryTrack}>
              {LANDING_MEDIA.gallery.map((photo, index) => {
                const story = GALLERY_STORIES[index] || {
                  badge: photo.label,
                  badgeTone: 'glass',
                  caption: photo.alt,
                };
                const badgeClass =
                  story.badgeTone === 'mint'
                    ? styles.storyBadgeMint
                    : story.badgeTone === 'amber'
                      ? styles.storyBadgeAmber
                      : styles.storyBadgeGlass;

                return (
                  <CarouselItem key={photo.id} className={styles.gallerySlide}>
                    <div className={styles.gallerySlideInner}>
                      <Card padding="none" interactive className={styles.galleryCard}>
                        <CardContent className={styles.galleryCardContent}>
                          <SafeImage src={photo.url} alt={photo.alt} className={styles.galleryImage} />
                          <div className={styles.galleryScrim} aria-hidden="true" />
                          <div className={styles.galleryContent}>
                            <span className={badgeClass}>{story.badge}</span>
                            <p className={styles.galleryCaption}>{story.caption}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </div>
    </section>
  );
}

export function SobreNosBentoSection({ variant = 'public' }) {
  const isApp = variant === 'app';

  return (
    <section
      id="problema"
      className={`${styles.bentoSection} ${isApp ? styles.sectionApp : ''}`.trim()}
      aria-label="O problema, benefícios e rede de parceiros"
    >
      <div className={`${styles.container} ${styles.bentoStack}`}>
        {/* Bento 1: O Problema (Sky Pastel) */}
        <article
          className={`${styles.bentoCard} ${styles.bentoProblema}`}
          aria-labelledby="problema-title"
        >
          <div className={styles.bentoCopy}>
            <span className={`${styles.bentoPill} ${styles.bentoPillTerracotta}`}>
              O Problema Real
            </span>
            <h3 id="problema-title" className={styles.bentoTitle}>
              Bons alimentos são descartados todos os dias por falta de conexão rápida.
            </h3>
            <p className={styles.bentoText}>
              No Brasil, cerca de 30% dos alimentos produzidos se perdem antes de chegar ao prato —
              muitos ainda frescos, apenas próximos da validade comercial ou com pequenas avarias na
              embalagem externa.
            </p>
            <div className={styles.bentoFeaturePills}>
              <span className={styles.bentoFeaturePill}>Sem burocracia de planilhas</span>
              <span className={styles.bentoFeaturePill}>Redução imediata de descarte</span>
            </div>
          </div>
          <div className={styles.bentoMediaCol}>
            <div className={styles.bentoImageFrame}>
              <SafeImage
                src={LANDING_MEDIA.bento.problema}
                alt="Feira e hortifrúti selecionado"
                className={styles.bentoImage}
              />
            </div>
          </div>
        </article>

        {/* Bento 2: Benefícios & Rastreabilidade (Mint Pastel · Imagem à esquerda no desktop) */}
        <article
          id="beneficios"
          className={`${styles.bentoCard} ${styles.bentoBeneficios}`}
          aria-labelledby="beneficios-title"
        >
          <div className={`${styles.bentoMediaCol} ${styles.bentoOrderMediaFirst}`}>
            <div className={styles.bentoImageFrame}>
              <SafeImage
                src={LANDING_MEDIA.bento.beneficios}
                alt="Refeição saudável preparada com alimentos resgatados"
                className={styles.bentoImage}
              />
            </div>
          </div>
          <div className={`${styles.bentoCopy} ${styles.bentoOrderCopySecond}`}>
            <span className={`${styles.bentoPill} ${styles.bentoPillBrand}`}>
              Rastreabilidade Total
            </span>
            <h3 id="beneficios-title" className={styles.bentoTitle}>
              Estoque atualizado a cada reserva e cancelamento.
            </h3>
            <p className={styles.bentoText}>
              Assim que uma ONG ou usuário reserva uma quantidade, o saldo disponível é recalculado
              instantaneamente. Se uma reserva for cancelada, as unidades retornam automaticamente ao
              catálogo e lotes vencidos são ocultados sem intervenção manual.
            </p>
            {!isApp && (
              <div className={styles.bentoCtaWrap}>
                <Link to="/cadastro" className={styles.bentoDarkCta}>
                  Ver filtros combináveis ao vivo →
                </Link>
              </div>
            )}
          </div>
        </article>

        {/* Bento 3: Rede de Confiança e Favoritos (Amber-Sky Pastel) */}
        <article
          className={`${styles.bentoCard} ${styles.bentoParceiros}`}
          aria-labelledby="parceiros-bento-title"
        >
          <div className={styles.bentoCopy}>
            <span className={`${styles.bentoPill} ${styles.bentoPillTerracotta}`}>
              Rede de Parceiros
            </span>
            <h3 id="parceiros-bento-title" className={styles.bentoTitle}>
              Favorite empresas parceiras e acompanhe doações recorrentes.
            </h3>
            <p className={styles.bentoText}>
              Inspecione CNPJ/MEI, endereço, telefone e todos os lotes ativos de cada
              estabelecimento no carrossel interativo de empresas. Ideal para ONGs que organizam
              rotas fixas semanais.
            </p>
          </div>
          <div className={styles.bentoMediaCol}>
            <div className={styles.bentoImageFrame}>
              <SafeImage
                src={LANDING_MEDIA.bento.parceiros}
                alt="Estabelecimento parceiro MesaPlus"
                className={styles.bentoImage}
              />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

export function SobreNosFutureSection({ variant = 'public' }) {
  const isApp = variant === 'app';

  return (
    <section
      id="proximos-passos"
      className={`${styles.futureSection} ${isApp ? styles.futureSectionApp : ''}`.trim()}
      aria-labelledby="passos-title"
    >
      <div className={styles.darkInner}>
        <div className={styles.darkHeader}>
          <span className={styles.darkPill}>Roadmap &amp; Evolução</span>
          <h2 id="passos-title" className={styles.darkTitle}>
            Próximos passos do MesaPlus
          </h2>
          <p className={styles.darkLead}>
            Tecnologia aplicada para ampliar a segurança alimentar e facilitar a operação diária de
            doadores e receptores.
          </p>
        </div>

        <div className={styles.roadmapList}>
          {ROADMAP_ITEMS.map((item) => {
            const codeClass =
              item.codeTone === 'sky'
                ? styles.codeSky
                : item.codeTone === 'amber'
                  ? styles.codeAmber
                  : styles.codeMint;

            return (
              <article key={item.code} className={styles.roadmapCard}>
                <div className={styles.roadmapInfo}>
                  <span className={`${styles.roadmapCode} ${codeClass}`}>{item.code}</span>
                  <h3 className={styles.roadmapTitle}>{item.title}</h3>
                  <p className={styles.roadmapText}>{item.description}</p>
                </div>
                <span
                  className={
                    item.statusActive ? styles.roadmapStatusActive : styles.roadmapStatusNeutral
                  }
                >
                  {item.status}
                </span>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SobreNosSecurityBanner({ variant = 'public' }) {
  const isApp = variant === 'app';

  return (
    <section
      className={`${styles.securitySection} ${isApp ? styles.sectionApp : ''}`.trim()}
      aria-labelledby="seguranca-alimentar-title"
    >
      <div className={styles.securityContainer}>
        <div className={styles.securityBanner}>
          <div className={styles.securityIconBox} aria-hidden="true">
            <ShieldCheck size={32} strokeWidth={1.8} />
          </div>
          <h2 id="seguranca-alimentar-title" className={styles.securityTitle}>
            Construído para segurança alimentar e privacidade.
          </h2>
          <p className={styles.securityText}>
            Alimentos vencidos são bloqueados automaticamente na exibição pública, senhas nunca
            trafegam em respostas de perfil e apenas contas verificadas podem publicar ou reservar
            lotes.
          </p>
          <div className={styles.securityPills}>
            {SECURITY_PILLS.map((pill) => (
              <span
                key={pill.label}
                className={pill.highlight ? styles.securityPillBrand : styles.securityPillDefault}
              >
                {pill.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Bloco institucional reutilizável (Landing e SobreNosPage autenticada).
 * Expõe as âncoras #sobre-nos, #problema, #proximos-passos e #beneficios.
 */
export function SobreNosContent({ variant = 'public' }) {
  return (
    <div className={`${styles.wrapper} ${variant === 'app' ? styles.wrapperApp : ''}`.trim()}>
      <SobreNosIntroSection variant={variant} />
      <SobreNosBentoSection variant={variant} />
      <SobreNosFutureSection variant={variant} />
      <SobreNosSecurityBanner variant={variant} />
    </div>
  );
}
