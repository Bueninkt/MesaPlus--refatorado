# Arquitetura Front-end — MesaPlus v2

Documento de referência arquitetural do **MesaPlus v2** (React.js + Vite, front-end puro hospedado na Vercel), projetado para operar inicialmente com camada de serviços mockados (`localStorage` + memória) e migrar sem refatoração de componentes para o back-end definitivo em **Node.js (Render) + MySQL + Cloudinary**.

Este documento consolida as regras de negócio extraídas do legado (`MESAPLUS_SPEC.md`) e o estado atual do repositório (`STATUS.md`)[cite: 1, 2], estabelecendo os padrões obrigatórios para todas as fases de implementação.

---

## 1. Princípios Arquiteturais e Correções Estruturais em Relação ao Legado

A arquitetura v2 resolve diretamente as dívidas técnicas mapeadas no código legado:

* **Isolamento total de dados:** nenhum componente React importa JSONs mockados ou faz chamadas `fetch` diretamente; toda leitura/escrita passa por `src/services/`.
* **Eliminação de duplicação por perfil:** as 6 navbars e as páginas duplicadas entre `ong` e `usuario` são unificadas em layouts, rotas e componentes orientados ao papel do usuário autenticado (`empresa`, `ong`, `usuario`).
* **Segurança e guarda de rotas:** adição de `ProtectedRoute`, `PublicOnlyRoute` e botão de logout no layout autenticado, eliminando verificações manuais espalhadas em `useEffect` nas páginas.
* **Sem credenciais ou URLs hardcoded no front-end:** remoção definitiva de tokens de upload expostos no cliente, URLs fixas de `localhost` e imagens externas hardcoded (`image2url.com`). Fallbacks passam a ser assets locais em `src/assets/`.
* **Padronização de nomenclatura e case-sensitivity:** arquivos e pastas seguem convenção rígida (`PascalCase` para componentes/páginas, `camelCase` para serviços/hooks/utils), evitando falhas de build no ambiente Linux da Vercel.
* **Correção de inconsistências de negócio:** unificação das regras de validação de senha, ativação da validação real de dígitos verificadores de CPF/CNPJ, remoção de `window.location.reload()` após edição, suporte a filtros combináveis no catálogo e normalização do perfil legado `'pessoa'` para `'usuario'`.

---

## 2. Árvore de Pastas do Novo `src/`

A pasta `legacy-src/` permanece isolada na raiz do projeto exclusivamente como referência somente leitura. Todo o código da v2 vive em `src/`:

```text
src/
├── assets/                          # Imagens estáticas, ícones customizados e placeholders locais
│   └── images/
│       ├── logo-mesaplus.svg
│       ├── placeholder-avatar.svg   # Substitui URL externa hardcoded do legado
│       └── placeholder-alimento.svg
│
├── config/                          # Configurações globais e leitura tipada de variáveis de ambiente
│   ├── env.js                       # VITE_USE_MOCKS, VITE_API_URL, VITE_MOCK_DELAY_MS
│   └── navigation.js                # Mapa de links da navbar por perfil (empresa, ong, usuario)
│
├── contexts/                        # Estado global leve (sem Redux)
│   └── AuthContext.jsx              # Sessão atual (user, token, role, login, logout, updateUser)
│
├── hooks/                           # Hooks reutilizáveis de domínio e UI
│   ├── useAuth.js                   # Consumo seguro do AuthContext
│   ├── usePagination.js             # Controle de página atual, slice e ajuste pós-exclusão
│   └── useDebounce.js               # Debounce para busca textual em filtros
│
├── layouts/                         # Estruturas de página compartilhadas (substituem as 6 navbars)
│   ├── PublicLayout/
│   │   ├── PublicLayout.jsx         # Navbar institucional (âncoras + Entrar/Cadastrar) + Footer
│   │   └── PublicLayout.module.css
│   ├── AuthLayout/
│   │   ├── AuthLayout.jsx           # Header limpo (Logo Mesa+ + botão contextual) para Auth/Cadastros
│   │   └── AuthLayout.module.css
│   └── AppLayout/
│       ├── AppLayout.jsx            # Shell autenticado único com AppNavbar dinâmica e Logout
│       └── AppLayout.module.css
│
├── components/
│   ├── ui/                          # Primitivos visuais semânticos (refinados na Fase de Design System)
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Select/
│   │   ├── Textarea/
│   │   ├── Card/
│   │   ├── Modal/
│   │   ├── Badge/
│   │   ├── Pagination/
│   │   ├── EmptyState/
│   │   ├── ImageUpload/             # Dropzone + preview + remoção (integrado ao mediaService)
│   │   └── Spinner/
│   │
│   ├── navigation/                  # Componentes de navegação e guarda de rotas
│   │   ├── AppNavbar.jsx            # Renderiza itens dinamicamente via config/navigation.js
│   │   ├── ProtectedRoute.jsx       # Valida autenticação + allowedRoles
│   │   └── PublicOnlyRoute.jsx      # Redireciona usuário já logado para sua rota inicial
│   │
│   ├── institutional/               # Blocos institucionais compartilhados (Landing + Sobre Nós)
│   │   └── SobreNosContent.jsx      # Conteúdo único reutilizado na Landing e em /app/sobre-nos
│   │
│   └── domain/                      # Componentes de negócio reutilizáveis entre perfis
│       ├── AlimentoCard/            # Card de alimento (modo catálogo, pedido e gestão empresa)
│       ├── AlimentoModal/           # Detalhe + reserva (ong/usuario) + edição inline (empresa)
│       ├── AlimentoForm/            # Formulário compartilhado de criação/edição de alimento
│       ├── EmpresaCard/             # Card de empresa (carrossel e favoritos)
│       ├── CarrosselEmpresas/       # Carrossel horizontal de empresas parceiras
│       ├── EmpresaModal/            # Detalhe da empresa + alimentos paginados + favoritar
│       └── FiltrosCatalogo/         # Filtros combináveis (categoria, empresa, validade, busca)
│
├── pages/
│   ├── public/
│   │   ├── LandingPage/
│   │   └── NotFoundPage/
│   │
│   ├── auth/
│   │   ├── LoginPage/
│   │   ├── HudCadastrosPage/        # Escolha do perfil de cadastro
│   │   ├── CadastroPage/            # Página unificada (/cadastro/:tipo -> usuario | empresa | ong)
│   │   └── RecuperarSenhaPage/      # Fluxo guiado em 3 etapas (e-mail -> código -> nova senha)
│   │
│   └── app/                         # Páginas autenticadas unificadas
│       ├── SobreNosPage/            # Acessível por empresa, ong e usuario
│       ├── MeuPerfilPage/           # Perfil unificado com blocos condicionais por role
│       ├── CatalogoPage/            # Unifica HomeOng + HomeUsuario
│       ├── MeusPedidosPage/         # Unifica MeusAlimentosOng + MeusAlimentosUsuario
│       ├── FavoritosPage/           # Unifica FavoritosOng + FavoritosUsuario
│       └── CadastrarAlimentoPage/   # Exclusiva de empresa
│
├── schemas/                         # Schemas Zod compartilhados (formulários + validação de dados)
│   ├── commonSchemas.js             # email, senha, telefone, cpf, cnpjMei, dataFutura
│   ├── authSchemas.js               # login, recuperarEmail, recuperarCodigo, novaSenha
│   ├── cadastroSchemas.js           # cadastroUsuario, cadastroEmpresa, cadastroOng
│   ├── perfilSchemas.js             # edição de perfil por role
│   └── alimentoSchemas.js           # criação e edição de alimento
│
├── services/                        # Única fronteira de dados da aplicação
│   ├── httpClient.js                # Wrapper nativo de fetch (Bearer token, JSON, AppError)
│   ├── mockStorage.js               # Persistência em localStorage versionada + latência simulada
│   ├── authService.js               # Facade: delega para adapters/mock ou adapters/http
│   ├── perfilService.js
│   ├── alimentosService.js
│   ├── empresasService.js
│   ├── pedidosService.js
│   ├── favoritosService.js
│   ├── catalogoAuxService.js        # Categorias e tipos de peso
│   ├── mediaService.js              # Upload/remoção no formato Cloudinary ({ url, publicId })
│   └── adapters/
│       ├── mock/                    # Implementações em memória/localStorage
│       │   ├── authMock.js
│       │   ├── perfilMock.js
│       │   ├── alimentosMock.js
│       │   ├── empresasMock.js
│       │   ├── pedidosMock.js
│       │   ├── favoritosMock.js
│       │   ├── catalogoAuxMock.js
│       │   └── mediaMock.js
│       └── http/                    # Stubs/implementações prontas para Node.js (Render)
│           ├── authHttp.js
│           ├── perfilHttp.js
│           ├── alimentosHttp.js
│           ├── empresasHttp.js
│           ├── pedidosHttp.js
│           ├── favoritosHttp.js
│           ├── catalogoAuxHttp.js
│           └── mediaHttp.js
│
├── mocks/                           # Dados iniciais (seed) usados exclusivamente por mockStorage.js
│   └── seedData.js                  # Usuários, empresas, ONGs, categorias, tiposPeso, alimentos, etc.
│
├── utils/                           # Funções puras sem dependência de React
│   ├── masks.js                     # maskPhone, maskCPF, maskCNPJ, unmaskDigits
│   ├── validators.js                # isValidCPF, isValidCNPJ (dígitos verificadores)
│   ├── formatters.js                # formatDateBR, formatPeso, formatStatus
│   └── errors.js                    # Classe padronizada AppError
│
├── styles/                          # Base global enxuta e tokens preparatórios do Design System
│   ├── reset.css
│   ├── tokens.css                   # Variáveis CSS neutras (refinadas na Fase 09)
│   └── global.css
│
├── router.jsx                       # Definição declarativa de rotas com Layouts e Guards
├── App.jsx                          # Providers (AuthProvider, Toaster, RouterProvider)
└── main.jsx                         # Entrypoint Vite