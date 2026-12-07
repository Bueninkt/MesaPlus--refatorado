# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

O **Mesa+ (MesaPlus v2)** atende três perfis distintos que interagem em torno do resgate de excedentes alimentares em boas condições de consumo:

1. **ONGs Beneficiárias (`ong`):** Coordenadores e voluntários de instituições sociais que buscam lotes de alimentos disponíveis perto do vencimento para compor refeições comunitárias ou cestas. Precisam escanear rapidamente validade, quantidade/peso, categoria e endereço da empresa doadora para reservar antes que o lote se esgote ou vença.
2. **Pessoas Beneficiárias (`usuario`):** Cidadãos pessoa física em busca de alimentos gratuitos ou solidários disponibilizados por estabelecimentos locais. Acessam majoritariamente pelo celular, precisam de navegação direta, filtros claros e acompanhamento simples de reservas (`Meus Pedidos`) e estabelecimentos de confiança (`Favoritos`).
3. **Empresas Doadoras (`empresa`):** Restaurantes, padarias, mercados, hortifrutis e produtores (CNPJ/MEI) que têm excedentes diários aptos para consumo. No balcão ou escritório, cadastram lotes rapidamente com foto, data de validade, peso/unidade e categorias, editam quantidades e acompanham o status de seus alimentos sem fricção burocrática.

## Product Purpose

Conectar estabelecimentos alimentícios com excedentes em boas condições a ONGs e pessoas físicas, evitando que alimentos próprios para consumo virem descarte e transformando-os em refeições acessíveis. Sucesso significa: uma empresa publicar um alimento em menos de dois minutos e uma ONG ou pessoa conseguir localizá-lo, verificar sua validade e reservá-lo com atualização imediata de estoque.

## Positioning

Diferente de aplicativos comerciais de delivery ou vitrines institucionais estáticas de doação, o Mesa+ opera como um **catálogo vivo orientado à perecibilidade e reserva direta multi-perfil**: recalcula dinamicamente itens vencidos, oculta lotes indisponíveis por padrão no catálogo de beneficiários, combina múltiplos filtros (`AND` entre categoria, empresa, data limite de validade e busca textual) e abate/estorna estoque em tempo real nas reservas e cancelamentos.

## Operating Context

- **Superfícies operacionais (`Operate`):** Catálogo unificado (`/app/catalogo`), gestão de alimentos da empresa (`/app/empresa/alimentos`, `/app/empresa/alimentos/novo`), reservas (`/app/pedidos`), empresas favoritas (`/app/favoritos`), perfil cadastral unificado (`/app/perfil`) e fluxos de autenticação/cadastro (`/login`, `/cadastro`, `/recuperar-senha`). Usados sob luz ambiente variada (cozinhas comerciais, escritórios de ONGs e telas mobile na rua).
- **Superfícies institucionais (`Persuade` / `Read`):** Landing page pública (`/`) e página institucional autenticada (`/app/sobre-nos`), que apresentam o problema do desperdício alimentar, o funcionamento em etapas e o convite ao cadastro gratuito dos três perfis.

## Capabilities and Constraints

- **Stack consolidada:** SPA em React + Vite + React Router, estilizada exclusivamente com **CSS Modules** + variáveis globais em `src/styles/tokens.css`, validação via `zod` + `react-hook-form`, notificações `sonner` e ícones `lucide-react` (proibido criar ícones em PNG).
- **Fronteira estrita de dados:** Zero chamadas diretas ou importação de JSON em componentes; tudo passa por `src/services/` no padrão Facade + Adapter (`mockStorage` em `localStorage` sob `mesaplus_v2_db_v1` e adaptadores HTTP prontos para Node.js no Render + MySQL).
- **Mídia padronizada:** Imagens trafegam no contrato `{ url, publicId }` (padrão Cloudinary, comprimidas em `<canvas>` até `600px` no modo mock); proibido usar Azure ou URLs externas hardcoded de fallback.
- **Isolamento do legado:** A pasta `legacy-src/` é estritamente somente leitura para consulta de regras de negócio; nunca importar arquivos dela em `src/`.

## Brand Commitments

- **Nome oficial:** Mesa+ / MesaPlus.
- **Direção de redesign aprovada:** Descartar integralmente a paleta escura/pesada e a fonte cursiva (`Alex Brush`) do sistema legado, adotando um sistema visual novo em **Light Mode acolhedor**, ancorado nas referências curadas via Inspo MCP (`goodeggs-com`, `ecologi-com--impact-shop` e `cooking-nytimes-com`), com par tipográfico editorial moderno (serifada acolhedora nos títulos institucionais + sans-serif limpa e legível na operação).
- **Assets locais:** Preservar integralmente o logotipo oficial `src/assets/images/logomesaplus-light.svg` como única marca vetorial do sistema (emoldurado sobre pílula/selo `Market Evergreen` `#0F5A3C` quando posicionado sobre barras claras) e utilizar fotografias reais curadas e verificadas do **Unsplash** para compor as seções editoriais (`LandingPage` e `SobreNosContent`) e enriquecer os dados demonstrativos iniciais (`seedData.js`), mantendo os fallbacks SVG locais (`placeholder-alimento.svg`, `placeholder-avatar.svg`) apenas para itens cadastrados manualmente sem foto.

## Evidence on Hand

- Código funcional completo das Fases 01 a 08 em `src/` (rotas protegidas, 3 perfis autenticáveis, catálogo com filtros combináveis, reservas com controle de estoque, favoritos e perfil unificado).
- Dados demonstrativos realistas em `src/mocks/seedData.js` (claramente escopados ao modo mock).
- Conteúdo institucional real em `src/components/institutional/SobreNosContent.jsx` e `src/pages/public/LandingPage/LandingPage.jsx` — **não fabricar depoimentos falsos, métricas de impacto não verificadas ou logotipos de clientes inexistentes**.

## Product Principles

1. **Perecibilidade visível em um olhar:** Data de validade, quantidade disponível, peso e origem (empresa doadora) nunca ficam escondidos; a urgência do alimento guia a hierarquia.
2. **Dignidade e acolhimento para quem doa e quem recebe:** Beneficiários (`ong` e `usuario`) navegam em uma experiência com o mesmo cuidado visual de uma mercearia fresca de primeira linha, sem aparência assistencialista precária ou burocrática.
3. **Unificação sem ambiguidade de papel:** Um único sistema coeso atende `empresa`, `ong` e `usuario`, deixando sempre explícito qual perfil está ativo e quais ações lhe pertencem.
4. **Velocidade operacional no mobile e no balcão:** Controles táteis generosos, formulários diretos com feedback imediato e zero recarregamentos forçados de página.

## Accessibility & Inclusion

- Conformidade mínima **WCAG 2.1 AA** de contraste (`>= 4.5:1` para textos normais e `>= 3:1` para textos grandes e bordas funcionais de controles), essencial para uso mobile em ambientes externos e usuários com letramento digital variado.
- Navegação completa por teclado (`:focus-visible` nítido, armadilha de foco e tecla `Escape` em modais), rótulos explícitos em todos os campos de formulário e alvos de toque mínimos de `44x44px` em telas móveis.
- Idioma do documento configurado corretamente como `pt-BR` e respeito a `prefers-reduced-motion`.
