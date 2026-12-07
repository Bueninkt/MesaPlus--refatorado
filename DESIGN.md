---
name: Mesa+
description: Plataforma solidária de resgate e redistribuição de alimentos entre empresas, ONGs e cidadãos
colors:
  primary: "#0F5A3C"
  primary-hover: "#0B462E"
  primary-soft: "#E7F3ED"
  secondary-terracotta: "#A54324"
  secondary-terracotta-soft: "#FCEEE9"
  tertiary-ochre: "#B45309"
  tertiary-ochre-soft: "#FEF5E7"
  paper-canvas: "#FAF8F4"
  surface-card: "#FFFFFF"
  surface-pantry: "#F3EFE8"
  border-warm: "#DDD6CA"
  border-warm-strong: "#B8AEA0"
  ink-forest: "#16211C"
  ink-muted: "#525E57"
  ink-inverse: "#FFFFFF"
  status-available: "#146C43"
  status-available-bg: "#E8F6EE"
  status-expiring: "#B45309"
  status-expiring-bg: "#FEF5E7"
  status-expired: "#A52A2A"
  status-expired-bg: "#FDECEC"
typography:
  display:
    fontFamily: "'Source Serif 4', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(2.25rem, 4vw, 3.25rem)"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Source Serif 4', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.5rem, 2.4vw, 2rem)"
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: "-0.015em"
  title:
    fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.02em"
rounded:
  sm: "6px"
  md: "10px"
  lg: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "72px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink-inverse}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface-pantry}"
    textColor: "{colors.ink-forest}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-outline:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink-forest}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-danger:
    backgroundColor: "{colors.status-expired}"
    textColor: "{colors.ink-inverse}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  card-default:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink-forest}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input-default:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink-forest}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  badge-available:
    backgroundColor: "{colors.status-available-bg}"
    textColor: "{colors.status-available}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  badge-expiring:
    backgroundColor: "{colors.status-expiring-bg}"
    textColor: "{colors.status-expiring}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
  badge-expired:
    backgroundColor: "{colors.status-expired-bg}"
    textColor: "{colors.status-expired}"
    rounded: "{rounded.pill}"
    padding: "3px 10px"
---

# Design System: Mesa+

## Overview

**Creative North Star: "A Despensa Comunitária Ensolarada" (The Sunlit Community Pantry)**

O sistema visual do **Mesa+** trata a redistribuição de alimentos excedentes com a mesma frescura, dignidade e clareza editorial de uma mercearia orgânica contemporânea e de um catálogo socioambiental transparente — ancorado nas referências curadas via Inspo MCP (`goodeggs.com`, `ecologi.com/impact-shop` e `cooking.nytimes.com`). Em vez de fundos escuros pesados, estética corporativa cinza-hospitalar ou aparência assistencialista improvisada, a interface respira sobre superfícies claras aquecidas como papel de padaria e linho cru, onde a fotografia real do alimento, a empresa parceira e a data de validade conduzem o olhar sem ruído.

O sistema opera em dois registros complementares sob a mesma gramática: nas páginas públicas e institucionais (**Persuade / Read**), a tipografia serifada editorial (`Source Serif 4`) e o ritmo espaçado constroem acolhimento humano e confiança na causa; nas superfícies autenticadas de catálogo, reservas e gestão de lotes (**Operate**), a interface recua para dar protagonismo à escaneabilidade rápida com `Public Sans`, cartões brancos nítidos, pílulas táteis e semântica rigorosa de perecibilidade. Rejeita-se integralmente a paleta escura legada, fontes cursivas decorativas (`Alex Brush`), gradientes neon/roxo genéricos de IA e sombras pesadas flutuantes.

**Key Characteristics:**
- **Light Mode orgânico e acolhedor:** Base creme-linho aquecida sobre a qual cartões brancos puros destacam alimentos e formulários por contraste tonal suave, nunca por excesso de sombras.
- **Editorial na mensagem, cirúrgico na operação:** Títulos institucionais em `Source Serif 4` trazem calor humano; toda a operação diária (filtros, tabelas de metadados, insumos, botões) usa `Public Sans` com números tabulares para quantidades, datas e pesos.
- **Semântica viva de perecibilidade:** Verde-mercado, ocre-mel e terracota-maturada comunicam disponibilidade, atenção ao vencimento e esgotamento com contraste WCAG AA garantido.
- **Geometria de mercado fresco:** Contêineres e cartões usam cantos macios moderados (`10px` a `16px`), enquanto botões primários, tags de categoria e selos de status assumem formato pílula (`9999px`).

## Colors

Uma paleta clara, terrosa e botânica onde neutros aquecidos de despensa sustentam um verde-mercado profundo de alta confiança e acentos culinários de terracota e ocre.

### Primary
- **Market Evergreen** (`#0F5A3C`): Ação primária da plataforma (CTAs principais, submissão de reserva/cadastro, item ativo de navegação, anel de foco e links de destaque). Transmite frescor alimentar e solidez institucional com contraste superior a `8.1:1` contra texto branco.
- **Deep Canopy** (`#0B462E`): Estado `:hover` e `:active` de ações primárias, aprofundando o tom sem deslocar o matiz.
- **Fresh Sage Wash** (`#E7F3ED`): Superfície sutil para destaques de seleção, fundo de pílulas ativas suaves, dropzones em estado de arraste e indicadores do perfil autenticado.

### Secondary
- **Terracotta Hearth** (`#A54324`): Acento secundário humano usado em chamadas editoriais pontuais, ícone/estado de empresa favoritada e destaques institucionais de impacto social (inspirado em `goodeggs.com`).
- **Warm Clay Tint** (`#FCEEE9`): Fundo suave de apoio para elementos de favorito ativo e destaques secundários.

### Tertiary
- **Honey Ochre** (`#B45309`): Acento funcional para alertas de perecibilidade próxima ("Vence hoje / amanhã"), avisos operacionais e contadores de estoque baixo, garantindo leitura nítida sobre fundo claro (`>= 5.0:1`).
- **Sunlit Wheat** (`#FEF5E7`): Superfície de fundo para avisos e badges de atenção de validade.

### Neutral
- **Warm Linen Canvas** (`#FAF8F4`): Plano de fundo base da área autenticada e de seções alternadas na landing page, substituindo o cinza frio genérico por calor orgânico sutil.
- **Crisp Porcelain** (`#FFFFFF`): Superfície principal de cartões (`AlimentoCard`, `EmpresaCard`, `Card`), modais, cabeçalhos fixos e campos de entrada de dados.
- **Pantry Oat** (`#F3EFE8`): Superfície secundária para estados `:hover` discretos, placeholders de imagem antes do carregamento, rodapé de modais, chips neutros e campos desabilitados.
- **Toasted Sesame** (`#DDD6CA`): Linha divisória estrutural padrão em bordas de cartões, cabeçalhos e separadores de seção.
- **Stone Bark** (`#B8AEA0`): Borda reforçada para controles interativos em repouso (`Input`, `Select`, `Textarea`, botões `outline`), cumprindo contraste não-textual `>= 3:1` quando combinada ao rótulo.
- **Forest Charcoal** (`#16211C`): Tinta principal para títulos e textos corridos — um quase-preto levemente esverdeado que harmoniza com a paleta sem endurecer a página (`contraste > 15:1`).
- **Olive Slate** (`#525E57`): Texto secundário para legendas, metadados de peso/empresa, placeholders acessíveis e textos auxiliares (`contraste >= 6.2:1` sobre branco e linho).

### Named Rules
**The Pantry Paper Rule.** Nunca use cinzas azulados frios (`#F3F4F6`, `#1F2937`) em planos de fundo ou bordas; todo neutro carrega um subtom quente de aveia/linho ou carvão-oliva para preservar o apetite visual em torno dos alimentos.

**The Freshness Traffic-Light Rule.** Cores saturadas de status (`status-available`, `status-expiring`, `status-expired`) são exclusivas para comunicar estado real de alimento, reserva ou validação de formulário — nunca como decoração aleatória em banners.

**The Single Evergreen CTA Rule.** Em qualquer viewport ou modal, apenas a ação conclusiva principal recebe preenchimento sólido em **Market Evergreen**; ações paralelas ("Cancelar", "Limpar filtros", "Voltar") usam superfície neutra ou contorno.

## Typography

**Display & Headline Font:** `'Source Serif 4'` (com fallback `Georgia, 'Times New Roman', serif`)
**Body & UI Font:** `'Public Sans'` (com fallback `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)
**Numeric/Code Font:** `font-variant-numeric: tabular-nums` aplicado na própria `Public Sans` para pesos, quantidades e datas (com `--font-mono` reservado apenas a códigos de verificação).

**Character:** O par une a autoridade acolhedora e editorial da `Source Serif 4` — que dá dignidade humana à causa na Home, no Sobre Nós e nos cabeçalhos principais de página — com a neutralidade franca, aberta e altamente legível da `Public Sans` nos controles, filtros e metadados densos.

### Hierarchy
- **Display** (`600`, `clamp(2.25rem, 4vw, 3.25rem)`, line-height `1.08`, tracking `-0.02em`): Exclusivo para o título hero da `LandingPage` e chamadas institucionais principais em superfícies `Persuade`.
- **Headline** (`600`, `clamp(1.5rem, 2.4vw, 2rem)`, line-height `1.18`, tracking `-0.015em`): Títulos `h1` de páginas autenticadas (`Catálogo de Alimentos`, `Meus Pedidos`, `Meus Alimentos`) e títulos de seção `h2` na `LandingPage` / `SobreNosContent`.
- **Title** (`600`, `1.125rem` / `18px`, line-height `1.3`, `Public Sans`): Nomes de alimentos em `AlimentoCard`, nomes de empresas em `EmpresaCard`, cabeçalhos de `Modal` e subtítulos de blocos cadastrais.
- **Body** (`400`, `1rem` / `16px`, line-height `1.55`, `Public Sans`): Descrições de alimentos, textos institucionais (largura máxima de leitura `65ch`), inputs em mobile (evitando auto-zoom no iOS) e mensagens de estado vazio.
- **Label** (`600`, `0.75rem` / `12px`, line-height `1.35`, tracking `0.02em`, `Public Sans`): Badges de status e categoria, tags de perfil na navbar (`ONG`, `Empresa`, `Pessoa`), contadores de filtro e metadados compactos.

### Named Rules
**The Editorial Threshold Rule.** `Source Serif 4` nunca desce abaixo de `20px` nem entra em botões, inputs, tabelas de metadados, badges ou modais operacionais; abaixo desse limiar, `Public Sans` assume 100% da interface.

**The Tabular Pantry Rule.** Quantidades de estoque, seletores `+ / -` de reserva, pesos (`kg`, `g`, `L`, `un`) e datas de validade (`DD/MM/AAAA`) usam sempre `font-variant-numeric: tabular-nums` para alinhamento vertical imediato na leitura rápida.

## Layout

O sistema espacial separa rigorosamente o ritmo de páginas institucionais do ritmo de telas operacionais:

- **Containers e Largura Máxima:** Largura máxima unificada de `1280px` (`--container-max`) centralizada com `padding-inline` fluido (`16px` no mobile até `32px` no desktop), alinhando perfeitamente `PublicLayout`, `AppNavbar` e o conteúdo principal de `AppLayout`. Formulários focados (`LoginPage`, `RecuperarSenhaPage`, `CadastroPage`, `CadastrarAlimentoPage`) usam colunas estreitas dedicadas (`440px` a `680px`).
- **Escala de Espaçamento (base `4px`):** Passos consistentes em `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `48px` e `72px`–`96px` entre grandes seções institucionais. Nunca zerar o ritmo vertical de seções com shorthand `padding: 0 24px` em contêineres.
- **Grids Responsivos:**
  - **Catálogo e Gestão de Alimentos:** Grid fluido de `1 coluna` (`< 640px`), `2 colunas` (`640px–1023px`) e `4 colunas` (`>= 1024px`, alinhado ao `pageSize = 4` do catálogo e ao padrão `ecologi.com/impact-shop`), com `gap: 20px`–`24px`.
  - **Filtros Combináveis (`FiltrosCatalogo`):** Barra horizontal em linha única ou duas linhas enxutas no desktop (`>= 900px`) e painel empilhado/colapsável amigável ao toque no mobile, mantendo contador de filtros ativos sempre visível.
  - **Modais Compostos (`EmpresaModal`):** Duas colunas lado a lado no desktop (lista paginada de alimentos + painel `AlimentoModal` inline) que colapsam graciosamente em pilha vertical única abaixo de `768px`, sem scroll horizontal.
- **Breakpoints de Referência:** `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`.

## Elevation & Depth

O Mesa+ adota **camadas tonais quentes em repouso e elevação suave apenas por interação ou sobreposição** (*Tonal Layering First*). Na área logada, a distinção entre o fundo `Warm Linen Canvas` (`#FAF8F4`) e os cartões `Crisp Porcelain` (`#FFFFFF`) contornados por `1px solid #DDD6CA` já estabelece hierarquia limpa sem poluição visual.

### Shadow Vocabulary
- **Resting Subtle** (`0 1px 2px rgba(22, 33, 28, 0.04)`): Aplicada opcionalmente a cartões principais e barras superiores fixas para ancoragem discreta.
- **Interactive Lift** (`0 8px 20px -4px rgba(22, 33, 28, 0.09), 0 2px 6px -1px rgba(22, 33, 28, 0.05)`): Exclusiva para o estado `:hover` / `:focus-within` de cartões clicáveis (`AlimentoCard`, `EmpresaCard`, cards de escolha em `HudCadastrosPage`).
- **Modal Dialog** (`0 20px 44px -8px rgba(22, 33, 28, 0.18), 0 4px 12px -2px rgba(22, 33, 28, 0.08)`): Reservada a diálogos sobrepostos (`Modal`, `AlimentoModal`, `EmpresaModal`) e menus móveis flutuantes sobre backdrop translúcido quente (`rgba(22, 33, 28, 0.52)` com `backdrop-filter: blur(2px)`).

### Named Rules
**The Quiet Rest Rule.** Cartões em repouso nunca projetam sombras difusas grandes; a elevação perceptível surge apenas quando um elemento pode ser clicado e recebe ponteiro/foco, ou quando flutua sobre o documento (modais e toasts).

## Shapes

A linguagem de formas diferencia **recipientes de conteúdo** de **gatilhos e selos táteis**:

- **Cartões, Painéis e Modais (`16px` / `--radius-lg`):** Cantos generosos e acolhedores que suavizam grades densas de alimentos e recortam fotografias no topo do card com harmonia.
- **Campos de Formulário e Controles de Entrada (`10px` / `--radius-md`):** `Input`, `Select`, `Textarea` e `ImageUpload` mantêm geometria retangular suave que sinaliza claramente entrada de texto (diferenciando-se de botões em pílula).
- **Botões, Badges e Pílulas de Categoria (`9999px` / `--radius-full`):** Todos os botões de ação (`Button`), links de CTA, tags de categoria e indicadores de status assumem formato pílula completo, ecoando a linguagem tátil de `goodeggs.com` e `ecologi.com`.
- **Elementos Internos Compactos (`6px` / `--radius-sm`):** Botões utilitários quadrados de fechar modal (`X`), paginação numérica compacta e miniaturas internas.

## Components

Componentes construídos com **CSS Modules** consumindo exclusivamente tokens semânticos de `src/styles/tokens.css`, com transições rápidas (`150ms–180ms cubic-bezier(0.2, 0, 0, 1)`) respeitando `prefers-reduced-motion: reduce`.

### Buttons
Pílulas táteis e confiantes, com altura mínima de toque acessível (`40px` em `md`, `44px` no mobile/CTAs `lg`).
- **Shape:** Pílula completa (`9999px`).
- **Primary:** Fundo `Market Evergreen`, texto branco (`600`), transição suave para `Deep Canopy` no hover.
- **Hover / Focus:** Leve escurecimento de superfície; `:focus-visible` exibe anel duplo nítido (`outline: 2px solid #0F5A3C` com `outline-offset: 2px`).
- **Secondary / Outline / Ghost / Danger:** `Secondary` usa fundo `Pantry Oat` com borda `Toasted Sesame`; `Outline` usa fundo branco com borda `Stone Bark`; `Ghost` é transparente para ações terciárias (`Limpar`, `Fechar`); `Danger` usa `status-expired` sólido apenas em exclusões/cancelamentos destrutivos.

### Chips & Badges
Indicadores imediatos de perecibilidade, categoria alimentar e papel do usuário.
- **Style:** Pílula (`9999px`), fonte `12px` semibold, borda sutil de `1px` derivada da cor semântica (com `color-mix` ou token dedicado) sobre fundo pastel correspondente.
- **State:** `success` (`Disponível` / `Reservado`), `warning` (`Vence em breve`), `danger` (`Vencido` / `Cancelado` / `Esgotado`), `neutral` (categorias do alimento como *Hortifruti*, *Padaria*, *Laticínios*) e `info` (identificador de perfil `Empresa`, `ONG`, `Pessoa`).

### Cards / Containers
Molduras limpas que colocam a foto e os dados vitais do alimento em primeiro plano.
- **Corner Style:** Bordas arredondadas macias (`16px`).
- **Background:** `Crisp Porcelain` (`#FFFFFF`) sobre o canvas `#FAF8F4`.
- **Shadow Strategy:** `Resting Subtle` em repouso; `Interactive Lift` + borda `Stone Bark` no hover de cards interativos.
- **Border:** `1px solid #DDD6CA`.
- **Internal Padding:** `16px` em cards densos de catálogo (`AlimentoCard`, `EmpresaCard`) e `24px` em cartões de formulário/seção (`Card`).

### Inputs / Fields
Campos francos, legíveis sob qualquer luz e com feedback de validação inequívoco.
- **Style:** Borda `1px solid #B8AEA0`, fundo `#FFFFFF`, raio `10px`, altura mínima `42px`–`44px`, fonte `16px` no mobile (`14px`–`15px` permitido apenas `>= 768px`).
- **Focus:** Borda muda para `Market Evergreen` acompanhada de halo suave `0 0 0 3px rgba(15, 90, 60, 0.16)`.
- **Error / Disabled:** Estado de erro aplica borda `#A52A2A` e mensagem auxiliar com ícone/cor semântica abaixo do campo; desabilitado/somente-leitura (como `CPF` e `CNPJ` em `MeuPerfilPage`) usa fundo `Pantry Oat` (`#F3EFE8`) e texto `Olive Slate`.

### Navigation
Cabeçalho fixo (`sticky top: 0`) unificado e responsivo tanto em `PublicLayout` quanto em `AppNavbar`.
- **Desktop:** Barra branca translúcida (`rgba(255, 255, 255, 0.94)` com `backdrop-filter: blur(8px)`) e borda inferior `#DDD6CA`; logotipo oficial `logomesaplus-light.svg` preservado sem alteração e emoldurado em um selo verde `Market Evergreen` (`#0F5A3C`) à esquerda (exatamente como o medalhão de marca de `goodeggs.com`), links centrais em pílula (`navLinkActive` em `Fresh Sage Wash` `#E7F3ED` com texto `Market Evergreen` `#0F5A3C`), avatar + badge de perfil + botão `Sair` à direita.
- **Mobile (`< 768px`):** Header compacto sem quebra desalinhada de linha, com botão hambúrguer acessível (`aria-expanded`, `aria-controls`) abrindo gaveta/menu colapsável com alvos de toque de `44px`.

### AlimentoCard (Signature Component)
Unidade central de decisão do Mesa+, compartilhada nos modos `catalogo`, `pedido` e `empresa`.
- **Anatomia:** Proporção de foto `16:10` no topo com placeholder SVG orgânico quando sem imagem; badge de status ancorado no canto superior direito com fundo opaco legível sobre qualquer foto; título do alimento em destaque (`18px`), linha da empresa doadora logo abaixo, pílulas de categoria e grade tabular compacta de **Validade**, **Peso** e **Disponível** antes da barra de ações.

## Do's and Don'ts

### Do:
- **Do** usar exclusivamente variáveis semânticas de `src/styles/tokens.css` em todos os arquivos `*.module.css`, permitindo manutenção centralizada.
- **Do** preservar intacto o arquivo oficial `src/assets/images/logomesaplus-light.svg` sem criar logos paralelas, aplicando-o sobre fundo `Market Evergreen` (`#0F5A3C`) sempre que aparecer em cabeçalhos claros, e usar fotografias reais verificadas do **Unsplash** nas superfícies editoriais e nos itens demonstrativos do seed.
- **Do** manter `font-size >= 16px` em `<input>`, `<select>` e `<textarea>` em viewports mobile (`< 768px`) para impedir zoom forçado do navegador móvel.
- **Do** preservar alvos clicáveis mínimos de `44x44px` em botões de carrossel, fechar modal, paginação, incrementar/decrementar quantidade e menu mobile.
- **Do** usar `lucide-react` com `strokeWidth={1.75}` ou `2` consistente e `aria-hidden="true"` quando acompanhado de rótulo textual.

### Don't:
- **Don't** reintroduzir as cores antigas do legado (`#1B4227` como fundo global escuro, `zoom: 0.85` no `html`) ou a fonte cursiva `Alex Brush`.
- **Don't** criar ou importar ícones em `.png`, referenciar arquivos de `legacy-src/` ou usar URLs externas hardcoded de placeholder.
- **Don't** aplicar gradientes roxos/azuis neon, *glassmorphism* pesado ou sombras coloridas estranhas ao universo alimentar e comunitário do produto.
- **Don't** permitir que `AppNavbar`, `FiltrosCatalogo` ou `EmpresaModal` gerem barra de rolagem horizontal ou empilhamento quebrado em `360px–390px` de largura.
