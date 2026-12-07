# Plano 09 — Design System e Responsividade

## 1. Objetivo

Transpor com fidelidade visual total a identidade editorial **Bevel Light + Esmeralda MesaPlus** do protótipo aprovado para toda a aplicação **MesaPlus v2** — cobrindo Landing Page (9 seções + palco multi-dispositivo), telas de autenticação e todas as rotas autenticadas de `empresa`, `ong` e `usuario` — utilizando 100% CSS Modules e CSS Custom Properties (zero Tailwind), com responsividade mobile-first (`375px` a `1440px`), acessibilidade WCAG AA, aplicação da marca oficial `logomesaplus-light.svg` e higiene completa de assets sem regressão funcional.

## 2. Pré-requisitos e Estado Esperado

* Fases 00 a 08 concluídas conforme Seção 7 de `ARQUITETURA.md`, com rotas (`src/router.jsx`), `AuthContext`, `ProtectedRoute`, `PublicOnlyRoute`, camada `src/services/` (mock/http), schemas Zod (`src/schemas/`) e páginas funcionais em `src/pages/` já operacionais.


* Arquivo oficial da marca posicionado em `src/assets/images/logomesaplus-light.svg` para importação via módulo ES pelo Vite.


* Dependências base (`react`, `react-router-dom`, `lucide-react`, `zod`, `react-hook-form`, `@hookform/resolvers`, `sonner`) já instaladas conforme Seção 3 de `ARQUITETURA.md`.



## 3. Referências no Legado (Somente Leitura)

* `legacy-src/pages/Lading/Landing.jsx` e `legacy-src/components/mainInicial/mainInicial.jsx` — consultar apenas a semântica das âncoras institucionais (`#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios`); ignorar CSS legado, ícones soltos e referências a `image2url.com`.


* `legacy-src/components/navbar*` — consultar apenas para confirmar ausência de rotas esquecidas; ignorar estrutura antiga de 6 navbars e qualquer estilo inline (já unificadas na Seção 4.1 de `ARQUITETURA.md`).



## 4. Arquivos a Criar ou Alterar em `src/`

**Configuração Global, Assets e Mídia**

* `[ALTERAR] index.html` — adicionar `<link rel="preconnect">` e fonte Google Fonts `Inter` (`400;500;600;700`), `lang="pt-BR"`, `<title>MesaPlus</title>` e remover qualquer referência a `vite.svg`.


* `[VERIFICAR] src/assets/images/logomesaplus-light.svg` — confirmar presença do SVG oficial da marca; remover `src/assets/react.svg`, `public/vite.svg` e `src/assets/images/logo-mesaplus.svg` caso residuais.


* `[ALTERAR] src/assets/images/placeholder-alimento.svg` — refinar SVG fallback local com paleta Bevel Light (`#EBF0F8` / `#0F766E`) para erro de carregamento em fotos de alimentos.


* `[ALTERAR] src/assets/images/placeholder-avatar.svg` — refinar SVG fallback local harmonizado com a paleta para perfis e logos de empresas.


* `[CRIAR] src/config/mediaPresets.js` — centralizar URLs otimizadas do Unsplash/Pexels (`?auto=format&fit=crop&w=800&q=80` ou equivalente Pexels) para Landing Page, mockups do palco, `SobreNosContent` e helpers de fallback.


* `[ALTERAR] src/mocks/seedData.js` — atualizar fotos demonstrativas de empresas e alimentos com URLs otimizadas de Unsplash/Pexels preservando `MediaAsset` (`{ url, publicId: 'mesaplus/seed/...' }`), zero `image2url.com`.



**Tokens e Estilos Base (`src/styles/`)**

* `[ALTERAR] src/styles/tokens.css` — definir a especificação completa de custom properties: superfícies (`#FFFFFF`, `#F5F8FC`, `#EBF0F8`, `#1F2025`, glass e overlay), tipografia (`--font-sans`, `--font-mono`, escala `clamp` e trackings `-0.035em`/`-0.03em`/`-0.02em`), marca e pastéis (`#0F766E`, `#115E59`, `#E6F5F2`, `#DCECFC`, `#96C9BE`, `#F7CF2D`, `#7C3224`, `#8D4C4E`, `#D97706`), estados semânticos, todos os 9 gradientes editoriais (`--gradient-hero-aura`, `--gradient-dark-section`, `--gradient-dark-card`, `--gradient-security-banner`, `--gradient-role-*`, `--gradient-bento-*`, `--gradient-faq-visual`), bordas, raios (`10px` a `36px` e `9999px`), sombras, `--focus-ring`, espaçamentos, `--ease-bevel`, durações e z-index.


* `[ALTERAR] src/styles/reset.css` — aplicar `-webkit-font-smoothing: antialiased`, `scroll-behavior: smooth`, `::selection` (`--color-selection-bg` / `#1F2025`) e bloco `@media (prefers-reduced-motion: reduce)`.


* `[ALTERAR] src/styles/global.css` — aplicar tipografia base, `:focus-visible` global (`outline: 2px solid var(--color-brand-primary); outline-offset: 2px`), prevenção de overflow horizontal e classes utilitárias de toast para `sonner`.


* `[ALTERAR] src/App.jsx` — configurar `<Toaster/>` (`sonner`) com estilo do protótipo (fundo `#FFFFFF`, `border-radius: 16px`, borda suave verde `#0F766E` / terracota `#7C3224`, sombra difusa e indicador de status).



**Primitivos UI (`src/components/ui/`)**

* `[CRIAR] src/components/ui/SafeImage/SafeImage.jsx` — wrapper de `<img>` com `onError` automático para `placeholder-alimento.svg` ou `placeholder-avatar.svg`, `loading="lazy"` (exceto quando `eager={true}`) e `decoding="async"`.


* `[ALTERAR] src/components/ui/Button/` (`Button.jsx`, `Button.module.css`) — formato pill, altura mínima `40px` (`44px` mobile), variantes `primary`, `secondary`, `brand`, `ghost`, `danger`, tamanhos `sm | md | lg`, `fullWidth` e `isLoading` com `Spinner`.


* `[ALTERAR] src/components/ui/Input/`, `PasswordInput/`, `Select/`, `Textarea/` — fundo `#F5F8FC`, `radius: 12px`, borda default, `:focus` branco + `#0F766E` + `--focus-ring`, erro com borda e mensagem em `#7C3224`.


* `[ALTERAR] src/components/ui/Card/` — variantes `default` (`24px`), `subtle` (`#F5F8FC`), `bento` (`32px`) e `interactive` (`translateY(-4px)` + `--shadow-hover` em `240ms var(--ease-bevel)`).


* `[ALTERAR] src/components/ui/Badge/` — pill `11px–12px` semibold com variantes `disponivel`, `alerta`/`venceEmBreve`, `esgotado`/`vencido`/`cancelado`, `reservado`/`info` e `neutral` (versões sólida para sobreposição em foto e suave para listas).


* `[ALTERAR] src/components/ui/Modal/` — overlay `rgba(0,0,0,0.45)` + `blur(4px)`, container branco `28px`, `--shadow-modal`, botão fechar circular `36×36px`, `role="dialog"`, `aria-modal="true"`, suporte a `Escape`, clique no backdrop e scroll interno seguro.


* `[ALTERAR] src/components/ui/Pagination/`, `EmptyState/`, `ImageUpload/`, `Spinner/` — aplicar tokens, pills (`aria-current="page"`), card `28px` com ícone Lucide circular, dropzone `#F5F8FC` `20px` tracejado com botões pill `Alterar foto`/`Remover` e spinner em `currentColor`/`#0F766E`.



**Layouts e Navegação (`src/layouts/`, `src/components/navigation/`)**

* `[ALTERAR] src/layouts/PublicLayout/` (`PublicLayout.jsx`, `PublicLayout.module.css`) — header sticky `64px` glass (`rgba(255,255,255,0.80)`, `blur(16px)`), `logomesaplus-light.svg` (`32–36px`), 4 âncoras desktop, botões pill `Entrar`/`Cadastrar-se`, menu mobile hambúrguer `44×44px` (`aria-expanded`) e footer com `logomesaplus-light.svg` + tagline.


* `[ALTERAR] src/layouts/AuthLayout/` (`AuthLayout.jsx`, `AuthLayout.module.css`) — header minimalista `64px` com `logomesaplus-light.svg` e ação contextual, fundo `--gradient-hero-aura`, card branco `28px` (`480–560px`) com prop/variante `wide` (`960px`) para `/cadastro`.


* `[ALTERAR] src/layouts/AppLayout/` (`AppLayout.jsx`, `AppLayout.module.css`) — shell autenticado em `--color-bg-subtle` (`#F5F8FC`, `min-height: 100vh`) e container responsivo (`max-width: 1440px`).


* `[ALTERAR] src/components/navigation/AppNavbar.jsx` e `AppNavbar.module.css` — header sticky `64px` (`rgba(255,255,255,0.90)` + `blur(16px)`), `logomesaplus-light.svg`, links pill dinâmicos via `config/navigation.js` (ativo `#1F2025`), pílula da conta com dot `#0F766E`, botão pill `Sair` e drawer mobile `< 768px`.



**Landing Page, Institucional e Páginas Públicas**

* `[CRIAR] src/components/institutional/HeroDeviceStage.jsx` e `HeroDeviceStage.module.css` — Palco Multi-Dispositivo Flutuante (MacBook Pro `760px`, iPad paisagem `350px` e iPhone 19.5:9 `375×812` em `scale(0.53)`) sobre sombra difusa única de chão, canvas `1140×505px` com escala proporcional via `ResizeObserver`, `logomesaplus-light.svg` (`22–26px`) nos mini-headers internos e barra pill de foco interativo (4 modos com `is-focused` / `is-dimmed`).


* `[ALTERAR] src/components/institutional/SobreNosContent.jsx` e `SobreNosContent.module.css` — seções compartilhadas (`#sobre-nos` com 4 métricas + galeria de 5 cards fotográficos, 3 Bento Cards pastéis `#problema`/`#beneficios`/Rede de Parceiros, `#proximos-passos` escuro `#1F2025` com 4 cards glass e Banner Segurança Alimentar) aceitando `variant="public" | "app"`.


* `[ALTERAR] src/pages/public/LandingPage/` (`LandingPage.jsx`, `LandingPage.module.css`) — montar todas as 9 seções editoriais (Hero + `HeroDeviceStage` + Marquee de Parceiros, `#sobre-nos`, 3 Perfis Unificados com gradientes `sky`/`mint`/`amber`, Bento Cards, `#proximos-passos`, Como Funciona com Accordion acessível + composição visual, Banner Segurança Alimentar, Depoimentos em 3 colunas e CTA Final Editorial).


* `[ALTERAR] src/pages/public/NotFoundPage/` — tela 404 sobre `--gradient-hero-aura` com display sutil e CTA pill contextual.



**Páginas de Autenticação (`src/pages/auth/`)**

* `[ALTERAR] src/pages/auth/LoginPage/` — layout refinado no card `28px`, seletor de tipo, `PasswordInput`, link *"Esqueci minha senha"* em `#0F766E` e CTA pill full-width.


* `[ALTERAR] src/pages/auth/HudCadastrosPage/` — 3 cards pastéis (`--gradient-role-sky`, `mint`, `amber`) em grid responsivo (`max-width: 960px`).


* `[ALTERAR] src/pages/auth/CadastroPage/` — badge de perfil no topo, grid 1→2 colunas e checklist visual de requisitos de senha (`getPasswordCriteria`) com checks `#0F766E`.


* `[ALTERAR] src/pages/auth/RecuperarSenhaPage/` — stepper visual pill em 3 etapas (`1. E-mail` → `2. Código` → `3. Nova Senha`) preservando o fluxo híbrido autenticado.



**Domínio e Páginas Autenticadas (`src/components/domain/`, `src/pages/app/`)**

* `[ALTERAR] src/components/domain/CarrosselEmpresas/` e `EmpresaCard/` — faixa horizontal rolável sem scrollbar visível (`scrollbar-width: none`), card compacto `22px` (`min-width: 260–280px`) com foto `56×56px` (`radius 16px`), coração `#7C3224`, truncamento e link *"Ver doações →"* `#0F766E`.


* `[ALTERAR] src/components/domain/FiltrosCatalogo/` — card branco `24px`, grid `1 / 2 / 5` colunas (busca `col-span-2` no desktop) e botão `Limpar` `#EBF0F8` (`radius 12px`).


* `[ALTERAR] src/components/domain/AlimentoCard/` — card `24px`, foto `176px` (catálogo) / `160px` (gestão) com `SafeImage`, badges pill sobre imagem (categoria branca + status semântico), nome da empresa `#0F766E`, truncamento `1 linha` + `line-clamp: 2`, rodapé estoque/validade ou botões `Editar`/`Excluir Lote`.


* `[ALTERAR] src/components/domain/AlimentoModal/` e `EmpresaModal/` — capas `224px`/`176px`, caixas `#F5F8FC` `16px`, stepper pill (`−`, qtd, `+`), botão pill favoritar (`#F7CF2D/35` vs `#F5F8FC`), lista paginada de lotes clicáveis e formulário inline de edição (`canEdit={true}`).


* `[ALTERAR] src/components/domain/AlimentoForm/` — card branco `28px` (`max-width: 760px`), checkboxes de categoria em pill, linha alinhada `Quantidade / Peso / Tipo de Peso`, `ImageUpload` e botões pill.


* `[ALTERAR] src/pages/app/CatalogoPage/` — cabeçalho com badge `#DCECFC`, `CarrosselEmpresas`, `FiltrosCatalogo`, grid `1 / 2 / 3 / 4` colunas de `AlimentoCard` e `Pagination`.


* `[ALTERAR] src/pages/app/MeusPedidosPage/` — cabeçalho com badge Mint + CTA `+ Nova Reserva`, grid `1–2` colunas de cards horizontais `24px` (`64×64px` thumb, badge `#DCECFC` `Reservado`, botão pill `Cancelar` danger suave) e `EmptyState`.


* `[ALTERAR] src/pages/app/FavoritosPage/` — página separada com badge Mint, grid `1–3` colunas de cards `24px` (`48×48px` thumb), `EmpresaModal` (`ocultarFavorito={true}`) e ação `Remover` em `#7C3224`.


* `[ALTERAR] src/pages/app/MeusAlimentosEmpresaPage/` e `CadastrarAlimentoPage/` — cabeçalho com badge `#DCECFC`, CTA `+ Cadastrar Novo Alimento`, faixa de 3 KPIs reais em cards `22px` (`Lotes Cadastrados`, `Lotes Ativos no Catálogo` em `#0F766E`, `Unidades Disponíveis`) e grid `1–3` colunas de gestão.


* `[ALTERAR] src/pages/app/MeuPerfilPage/` e `SobreNosPage/` — container `840px` com card `28px` (avatar `ImageUpload`, badge de papel, campos imutáveis diferenciados e card `#F5F8FC` `20px` de Segurança/Alterar Senha) e `SobreNosContent` com `variant="app"`.



## 5. Contratos de Dados e Serviços (`src/services/`)

Todos os contratos de entidades, assinaturas de `src/services/*`, chaves de storage (`mesaplus_v2_db_v1`, `mesaplus_v2_session`) e endpoints HTTP da Seção 5 e Seção 6 de `ARQUITETURA.md` permanecem **inalterados** nesta fase.

Novos contratos exclusivamente de apresentação/mídia estática:

```js
// src/config/mediaPresets.js
export const LANDING_MEDIA = {
  heroStage: { /* URLs Unsplash/Pexels otimizadas para MacBook, iPad e iPhone */ },
  gallery: [ /* 5 objetos { id, label, alt, url } */ ],
  bento: { problema: '...', beneficios: '...', parceiros: '...' },
  howItWorks: { url: '...', alt: '...' },
};

export const SEED_MEDIA = {
  empresas: { /* URLs otimizadas usadas em src/mocks/seedData.js */ },
  alimentos: { /* URLs otimizadas usadas em src/mocks/seedData.js */ },
};

// src/components/ui/SafeImage/SafeImage.jsx
// Props: { src, alt, fallbackType?: 'alimento' | 'avatar', eager?: boolean, className?: string, ...imgProps }

```

* **Preservação do `MediaAsset`:** cada imagem em `src/mocks/seedData.js` continua seguindo `{ url: string, publicId: string }` (ex.: `publicId: 'mesaplus/seed/alimento-1'`), compatível com `mediaService` e futura migração para Cloudinary.


* **Escala do `HeroDeviceStage`:** `ResizeObserver` observa o container externo (`heroStageOuter`) e aplica `scale = Math.min(1, availableWidth / 1140)` ao canvas `1140×505px`, ajustando `height: Math.round(505 * scale)` para impedir corte ou overflow horizontal.



## 6. Regras de Negócio e Fluxos por Perfil

* **Público / Auth:** Landing Page expõe 9 seções e âncoras navegáveis (`#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios`), `HeroDeviceStage` permite focar qualquer dispositivo ou resetar para `Ecossistema Completo`, Marquee pausa no `:hover` e paralisa sob `prefers-reduced-motion: reduce`, e o Accordion em *Como Funciona* alterna itens via `<button aria-expanded>`. `LoginPage`, `HudCadastrosPage`, `CadastroPage` e `RecuperarSenhaPage` (incluindo acesso híbrido autenticado) preservam 100% das validações Zod e redirecionamentos da Fase 03–04.


* **Empresa:** `AppNavbar` exibe links de `empresa` (`Meus Alimentos`, `Cadastrar Alimento`, `Sobre Nós`, `Meu Perfil`) + pílula da sessão + `Sair`; `MeusAlimentosEmpresaPage` calcula dinamicamente os 3 KPIs (`Lotes Cadastrados`, `Lotes Ativos no Catálogo`, `Unidades Disponíveis`) a partir da lista real retornada pelo `alimentosService`; `AlimentoCard` modo gestão destaca status dinâmicos (`disponivel`, `esgotado`, `vencido`, `inativo`), edita via `AlimentoModal` (`canEdit={true}`) e exclui de forma reativa; `MeuPerfilPage` exibe `CNPJ/MEI` somente leitura e `endereco` editável.


* **ONG:** compartilha integralmente `CatalogoPage` (filtros combináveis + `apenasDisponiveis: true`), `MeusPedidosPage` (`/app/pedidos`, cancelamento com estorno de estoque), `FavoritosPage` (`/app/favoritos` mantida separada de pedidos), `SobreNosPage` (`variant="app"`, sem CTAs de login/cadastro) e `MeuPerfilPage` (dados de contato sem CPF/CNPJ).


* **Usuário:** compartilha integralmente os mesmos layouts, componentes e páginas de `ONG`, exibindo adicionalmente o campo `CPF` somente leitura mascarado em `MeuPerfilPage`.



## 7. Restrições (NÃO FAZER)

* Não editar ou importar arquivos de `legacy-src/`.
* Não acoplar mocks diretamente nos componentes (toda leitura/escrita segue via `src/services/`).
* Não instalar nem usar Tailwind CSS (100% CSS Modules + `src/styles/tokens.css`).


* Não implementar artefatos exclusivos do protótipo HTML: barra superior escura de troca de telas, tela `5. Guia tokens.css` nem o seletor demonstrativo `#role-switcher` na `AppNavbar`.


* Não unificar `/app/pedidos` e `/app/favoritos` em uma única página/rota; manter rotas separadas conforme `src/router.jsx`.


* Não usar URLs do legado (`image2url.com`), SDKs/padrões da Azure ou manter assets residuais do template Vite (`react.svg`, `vite.svg`).


* Não espalhar URLs literais do Unsplash/Pexels pelos componentes nem renderizar `<img>` externa sem fallback `onError` para SVG local (`SafeImage`).


* Não alterar regras de negócio, contratos de `src/services/`, schemas Zod (`src/schemas/`), `AuthContext` ou guards de rota.



## 8. Critérios de Pronto e Validação no Antigravity

1. `npm run build` concluído sem erros de compilação, imports quebrados ou assets faltantes.


2. Rodar `npm run dev` e validar em `375px`, `768px`, `1024px` e `1440px`:
* Zero overflow horizontal (`document.documentElement.scrollWidth <= window.innerWidth`) em todas as rotas públicas, de autenticação e autenticadas.


* Logo `logomesaplus-light.svg` nítida e sem distorção em `PublicLayout` (header e footer), `AuthLayout`, `AppNavbar` (desktop e drawer mobile) e nos mockups do `HeroDeviceStage`.


* Landing Page: todas as 9 seções fiéis ao protótipo, `HeroDeviceStage` escalando proporcionalmente com os 4 botões de foco (`is-focused` / `is-dimmed`), marquee pausando no hover/reduced-motion e accordion acessível.


* Fallback resiliente: simular falha de rede/URL quebrada em uma imagem e confirmar substituição automática por `placeholder-alimento.svg` ou `placeholder-avatar.svg`.


* Acessibilidade: navegação por `Tab` exibindo `:focus-visible` em `#0F766E`, fechamento de modais com `Escape`, contraste legível e `aria-expanded` em menus/accordions.


* Fluxos completos sem regressão: login/cadastro/recuperação, gestão de alimentos + KPIs da `empresa`, catálogo/filtros/reserva/cancelamento/favoritos de `ong` e `usuario`, edição de perfil e `SobreNosPage`, com toasts `sonner` estilizados.




3. Aplicar em `docs/STATUS.md` exatamente a atualização definida na Seção 9.

## 9. Atualização do `STATUS.md`

Ao concluir o build e a validação desta fase, o Antigravity deve atualizar `docs/STATUS.md` com:

* **Fase Atual:** Fase 10 — QA, Preparação para API e Deploy na Vercel (Pronta para iniciar)


* **Marcar como concluído (`[x]`):**
* `src/styles/tokens.css`, `reset.css` e `global.css` implementados com a estética Bevel Light + Esmeralda MesaPlus (100% CSS Modules, sem Tailwind)


* Marca oficial `src/assets/images/logomesaplus-light.svg` aplicada em todos os layouts e no palco da Hero, com higiene de assets residuais concluída


* Primitivos UI (`src/components/ui/`), `SafeImage` (fallback SVG local) e toasts (`sonner`) refinados com acessibilidade WCAG AA


* Landing Page completa (9 seções + `HeroDeviceStage` interativo + marquee + accordion) e `SobreNosContent` (`public` e `app`) estilizados


* Layouts (`PublicLayout`, `AuthLayout`, `AppLayout`/`AppNavbar`), telas de autenticação e todas as páginas autenticadas dos 3 perfis responsivas (`375px` a `1440px`) e sem regressão funcional




* **Última Entrega:** Aplicação integral do Design System Bevel Light + Esmeralda MesaPlus em `src/styles/`, primitivos `src/components/ui/`, layouts unificados, Landing Page com `HeroDeviceStage` e todas as telas de autenticação e domínio (`empresa`, `ong`, `usuario`). Adicionados `src/config/mediaPresets.js` e `SafeImage` com fallback automático para SVGs locais e atualizadas as mídias do `seedData.js` mantendo o contrato `MediaAsset`.
* **Próximos Passos:** Fase 10 — Auditar contratos `adapters/http/*` para prontidão com Node.js (Render) + MySQL + Cloudinary, executar checklist E2E nos 3 perfis, configurar `vercel.json` (fallback SPA), documentar a virada `VITE_USE_MOCKS=false` e publicar na Vercel.


* **Pendências e Alertas:** Remover pendências visuais, de responsividade e de higiene de assets das Fases 01–08; caso o navegador de teste possua estado antigo em `mesaplus_v2_db_v1`, acionar `resetMockDb()` para carregar as novas URLs de mídia do `seedData.js`.