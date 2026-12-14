import { useEffect, useRef, useState } from 'react';
import { Calendar, CheckCircle2, Heart, MapPin } from 'lucide-react';
import logoMesaPlus from '../../assets/images/logomesaplus-light.svg';
import { LANDING_MEDIA } from '../../config/mediaPresets';
import { SafeImage } from '../ui';
import styles from './HeroDeviceStage.module.css';

const STAGE_BASE_WIDTH = 1140;
const STAGE_BASE_HEIGHT = 505;

const FOCUS_MODES = [
  { id: 'all', label: 'Ecossistema Completo' },
  { id: 'macbook', label: 'Notebook · Empresas' },
  { id: 'ipad', label: 'Tablet · Catálogo' },
  { id: 'iphone', label: 'Celular · ONGs & Cidadãos' },
];

export function HeroDeviceStage() {
  const outerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [focusMode, setFocusMode] = useState('all');

  useEffect(() => {
    const element = outerRef.current;
    if (!element) return undefined;

    const updateScale = () => {
      const availableWidth = element.clientWidth || STAGE_BASE_WIDTH;
      const nextScale = Math.min(1, Math.max(0.28, availableWidth / STAGE_BASE_WIDTH));
      setScale(nextScale);
    };

    updateScale();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateScale);
      observer.observe(element);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const scaledHeight = Math.round(STAGE_BASE_HEIGHT * scale);

  function getDeviceStateClass(deviceId) {
    if (focusMode === 'all') return '';
    return focusMode === deviceId
      ? `${styles.isFocused} is-focused`
      : `${styles.isDimmed} is-dimmed`;
  }

  return (
    <div className={styles.stageWrapper}>
      <div
        ref={outerRef}
        className={styles.heroStageOuter}
        style={{ height: `${scaledHeight}px` }}
      >
        <div
          className={styles.stageCanvas}
          style={{
            transform: `scale(${scale})`,
          }}
        >
          <div className={styles.floorShadow} aria-hidden="true" />

          {/* ---------------- MacBook Pro (760px) — Gestão Empresa ---------------- */}
          <article
            className={`${styles.macbook} ${getDeviceStateClass('macbook')}`.trim()}
            aria-label="Prévia Web — Painel da Empresa Doadora"
          >
            <div className={styles.macbookScreen}>
              <div className={styles.macbookCamera} aria-hidden="true" />
              <div className={styles.appWindow}>
                <div className={styles.miniHeader}>
                  <div className={styles.miniBrand}>
                    <span className={styles.miniLogoBadge}>
                      <img src={logoMesaPlus} alt="MesaPlus" className={styles.miniLogo} />
                    </span>
                    <span className={styles.miniBrandText}>MesaPlus</span>
                  </div>
                  <div className={styles.miniNavPills}>
                    <span className={styles.miniNavActive}>Meus Alimentos</span>
                    <span className={styles.miniNavItem}>Cadastrar</span>
                    <span className={styles.miniNavItem}>Perfil</span>
                  </div>
                  <div className={styles.miniAccountPill}>
                    <span className={styles.miniDot} />
                    <span>Padaria Pão Dourado</span>
                  </div>
                </div>

                <div className={styles.macbookContent}>
                  <div className={styles.macbookTopRow}>
                    <div>
                      <span className={styles.miniRoleChip}>Painel da Empresa</span>
                      <h3 className={styles.macbookHeading}>Gestão de Lotes Solidários</h3>
                    </div>
                    <span className={styles.miniPrimaryBtn}>+ Novo Lote</span>
                  </div>

                  <div className={styles.miniKpiRow}>
                    <div className={styles.miniKpiCard}>
                      <span className={styles.miniKpiLabel}>Lotes Cadastrados</span>
                      <strong className={styles.miniKpiValue}>12</strong>
                    </div>
                    <div className={`${styles.miniKpiCard} ${styles.miniKpiHighlight}`}>
                      <span className={styles.miniKpiLabel}>Ativos no Catálogo</span>
                      <strong className={styles.miniKpiValueBrand}>9</strong>
                    </div>
                    <div className={styles.miniKpiCard}>
                      <span className={styles.miniKpiLabel}>Unidades Disponíveis</span>
                      <strong className={styles.miniKpiValue}>65 un.</strong>
                    </div>
                  </div>

                  <div className={styles.macbookCardsGrid}>
                    <div className={styles.miniFoodCard}>
                      <div className={styles.miniFoodPhotoWrap}>
                        <SafeImage
                          src={LANDING_MEDIA.heroStage.paoArtesanal}
                          alt="Pães Franceses do Dia"
                          eager
                          className={styles.miniFoodPhoto}
                        />
                        <span className={styles.miniOverlayCat}>Padaria</span>
                        <span className={styles.miniOverlayOk}>Disponível</span>
                      </div>
                      <div className={styles.miniFoodBody}>
                        <strong className={styles.miniFoodTitle}>Pães Franceses do Dia</strong>
                        <span className={styles.miniFoodMeta}>15 un. · 500 g · Vence em 2 dias</span>
                      </div>
                    </div>

                    <div className={styles.miniFoodCard}>
                      <div className={styles.miniFoodPhotoWrap}>
                        <SafeImage
                          src={LANDING_MEDIA.heroStage.macaGala}
                          alt="Caixas de Maçã Gala"
                          eager
                          className={styles.miniFoodPhoto}
                        />
                        <span className={styles.miniOverlayCat}>Hortifrúti</span>
                        <span className={styles.miniOverlayOk}>Disponível</span>
                      </div>
                      <div className={styles.miniFoodBody}>
                        <strong className={styles.miniFoodTitle}>Caixas de Maçã Gala</strong>
                        <span className={styles.miniFoodMeta}>8 un. · 3 kg · Validade ativa</span>
                      </div>
                    </div>

                    <div className={styles.miniFoodCard}>
                      <div className={styles.miniFoodPhotoWrap}>
                        <SafeImage
                          src={LANDING_MEDIA.heroStage.tomateItaliano}
                          alt="Tomates Italianos Maduros"
                          eager
                          className={styles.miniFoodPhoto}
                        />
                        <span className={styles.miniOverlayCat}>Hortifrúti</span>
                        <span className={styles.miniOverlayWarn}>Vence amanhã</span>
                      </div>
                      <div className={styles.miniFoodBody}>
                        <strong className={styles.miniFoodTitle}>Tomates Italianos</strong>
                        <span className={styles.miniFoodMeta}>10 un. · 2,5 kg · Prioridade</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.macbookBase} aria-hidden="true">
              <div className={styles.macbookNotch} />
            </div>
          </article>

          {/* ---------------- iPad Paisagem (350px) — Catálogo ONG ---------------- */}
          <article
            className={`${styles.ipad} ${getDeviceStateClass('ipad')}`.trim()}
            aria-label="Prévia Tablet — Catálogo da ONG Beneficiária"
          >
            <div className={styles.ipadScreen}>
              <div className={styles.miniHeaderCompact}>
                <div className={styles.miniBrand}>
                  <span className={styles.miniLogoBadgeSm}>
                    <img src={logoMesaPlus} alt="MesaPlus" className={styles.miniLogo} />
                  </span>
                  <span className={styles.miniBrandTextSm}>Catálogo ONG</span>
                </div>
                <span className={styles.miniTagMint}>Mesa Solidária</span>
              </div>

              <div className={styles.ipadBody}>
                <div className={styles.ipadFilterBar}>
                  <span className={styles.ipadFilterActive}>Hortifrúti</span>
                  <span className={styles.ipadFilterChip}>Padaria</span>
                  <span className={styles.ipadFilterChip}>Até 48h</span>
                </div>

                <div className={styles.ipadFeaturedCard}>
                  <SafeImage
                    src={LANDING_MEDIA.heroStage.hortifrutiCesta}
                    alt="Cesta Hortifrúti Terra Viva"
                    eager
                    className={styles.ipadPhoto}
                  />
                  <div className={styles.ipadCardInfo}>
                    <span className={styles.ipadCompany}>Hortifrúti Terra Viva</span>
                    <strong className={styles.ipadTitle}>Cesta de Legumes Frescos</strong>
                    <div className={styles.ipadMetaRow}>
                      <span>
                        <Calendar size={11} aria-hidden="true" /> Validade 4 dias
                      </span>
                      <strong>10 lotes</strong>
                    </div>
                    <span className={styles.ipadReserveBtn}>Reservar para ONG</span>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* ---------------- iPhone 19.5:9 (375×812 em scale(0.53)) — Cidadão ---------------- */}
          <div className={`${styles.iphoneAnchor} ${getDeviceStateClass('iphone')}`.trim()}>
            <article
              className={styles.iphoneFrame}
              aria-label="Prévia Mobile — Reservas e Favoritos do Cidadão"
            >
              <div className={styles.iphoneIsland} aria-hidden="true" />
              <div className={styles.iphoneHeader}>
                <div className={styles.miniBrand}>
                  <span className={styles.miniLogoBadgePhone}>
                    <img src={logoMesaPlus} alt="MesaPlus" className={styles.miniLogo} />
                  </span>
                  <span className={styles.iphoneBrandName}>MesaPlus</span>
                </div>
                <span className={styles.iphoneRolePill}>Cidadão</span>
              </div>

              <div className={styles.iphoneContent}>
                <div className={styles.iphoneGreeting}>
                  <span>Olá, Mariana</span>
                  <strong>Reserva confirmada para retirada</strong>
                </div>

                <div className={styles.iphoneOrderCard}>
                  <SafeImage
                    src={LANDING_MEDIA.heroStage.paoArtesanal}
                    alt="Cesta de Pães"
                    eager
                    className={styles.iphoneOrderPhoto}
                  />
                  <div className={styles.iphoneOrderBody}>
                    <div className={styles.iphoneOrderTop}>
                      <span className={styles.iphoneReservedBadge}>
                        <CheckCircle2 size={14} aria-hidden="true" /> Reservado
                      </span>
                      <span className={styles.iphoneQty}>2 un.</span>
                    </div>
                    <strong className={styles.iphoneOrderTitle}>Pães Franceses do Dia</strong>
                    <span className={styles.iphoneOrderLocation}>
                      <MapPin size={13} aria-hidden="true" /> Padaria Pão Dourado · Centro
                    </span>
                  </div>
                </div>

                <div className={styles.iphoneFavSection}>
                  <span className={styles.iphoneSectionLabel}>Parceiros Favoritos</span>
                  <div className={styles.iphoneFavRow}>
                    <SafeImage
                      src={LANDING_MEDIA.heroStage.padariaLogo}
                      alt="Padaria Pão Dourado"
                      fallbackType="avatar"
                      eager
                      className={styles.iphoneFavAvatar}
                    />
                    <div className={styles.iphoneFavInfo}>
                      <strong>Padaria Pão Dourado</strong>
                      <span>3 lotes ativos hoje</span>
                    </div>
                    <Heart size={18} className={styles.iphoneHeart} fill="currentColor" aria-hidden="true" />
                  </div>

                  <div className={styles.iphoneFavRow}>
                    <SafeImage
                      src={LANDING_MEDIA.heroStage.hortifrutiLogo}
                      alt="Hortifrúti Terra Viva"
                      fallbackType="avatar"
                      eager
                      className={styles.iphoneFavAvatar}
                    />
                    <div className={styles.iphoneFavInfo}>
                      <strong>Hortifrúti Terra Viva</strong>
                      <span>2 lotes ativos hoje</span>
                    </div>
                    <Heart size={18} className={styles.iphoneHeart} fill="currentColor" aria-hidden="true" />
                  </div>
                </div>

                <div className={styles.iphoneCta}>Explorar Catálogo Local</div>
              </div>
            </article>
          </div>
        </div>
      </div>

      <div
        className={styles.focusToolbar}
        role="toolbar"
        aria-label="Alternar foco entre dispositivos da plataforma"
      >
        {FOCUS_MODES.map(({ id, label }) => {
          const active = focusMode === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setFocusMode(id)}
              aria-pressed={active}
              className={`${styles.focusPill} ${active ? styles.focusPillActive : ''}`.trim()}
            >
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
