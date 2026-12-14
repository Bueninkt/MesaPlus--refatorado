# Arquitetura Front-end — MesaPlus v2 (v1.1)

Documento de referência arquitetural do **MesaPlus v2** (React.js + Vite, front-end puro hospedado na Vercel), projetado para operar inicialmente com camada de serviços mockados (`localStorage` + memória) e migrar sem refatoração de componentes para o back-end definitivo em **Node.js (Render) + MySQL (TiDB Cloud) + Cloudinary**.

Este documento consolida as regras de negócio extraídas do legado (`MESAPLUS_SPEC.md`), o código consolidado nas Fases 00 a 03 (`STATUS.md`) e os ajustes arquiteturais da revisão **v1.1**, estabelecendo os padrões obrigatórios para todas as fases de implementação.

---

## 1. Princípios Arquiteturais e Correções Estruturais em Relação ao Legado

A arquitetura v2 resolve diretamente as dívidas técnicas mapeadas no código legado:

* **Isolamento total de dados:** nenhum componente React importa JSONs mockados ou faz chamadas `fetch` diretamente; toda leitura/escrita passa por `src/services/`.
* **Eliminação de duplicação por perfil:** as 6 navbars e as páginas duplicadas entre `ong` e `usuario` são unificadas em layouts, rotas e componentes orientados ao papel do usuário autenticado (`empresa`, `ong`, `usuario`).
* **Segurança e guarda de rotas:** adição de `ProtectedRoute`, `PublicOnlyRoute` e botão de logout no layout autenticado, eliminando verificações manuais espalhadas em `useEffect` nas páginas.
* **Sem credenciais ou URLs hardcoded no front-end:** remoção definitiva de tokens de upload expostos no cliente, URLs fixas de `localhost` e imagens externas hardcoded (`image2url.com`). Fallbacks passam a ser assets locais em `src/assets/`.
* **Padronização de nomenclatura e case-sensitivity:** arquivos e pastas seguem convenção rígida (`PascalCase` para componentes/páginas, `camelCase` para serviços/hooks/utils), evitando falhas de build no ambiente Linux da Vercel.
* **Correção de inconsistências de negócio:** unificação das regras de validação de senha, remoção das travas legadas em nomes (`maxLength={15}` e exigência de inicial maiúscula), ativação da validação real de dígitos verificadores de CPF/CNPJ, remoção de `window.location.reload()` após edição, suporte a filtros combináveis no catálogo e normalização do perfil legado `'pessoa'` para `'usuario'`.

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
│   │   ├── PasswordInput/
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
│       ├── MeuPerfilPage/           # Perfil cadastral unificado com blocos condicionais por role
│       ├── CatalogoPage/            # Unifica HomeOng + HomeUsuario
│       ├── MeusPedidosPage/         # Unifica MeusAlimentosOng + MeusAlimentosUsuario
│       ├── FavoritosPage/           # Unifica FavoritosOng + FavoritosUsuario
│       ├── MeusAlimentosEmpresaPage/# Exclusiva de empresa (home pós-login: listagem, edição e exclusão)
│       └── CadastrarAlimentoPage/   # Exclusiva de empresa
│
├── schemas/                         # Schemas Zod compartilhados (formulários + validação de dados)
│   ├── commonSchemas.js             # nome (sem trava maiúscula), email, senha (10-14), telefone, cpf, cnpjMei, endereco, dataFutura
│   ├── authSchemas.js               # login, recuperarEmail, recuperarCodigo, novaSenha + getPasswordCriteria
│   ├── cadastroSchemas.js           # cadastroUsuario, cadastroEmpresa, cadastroOng (reutilizam commonSchemas/authSchemas)
│   ├── perfilSchemas.js             # edição cadastral por role (reutiliza commonSchemas; sem campo senha)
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
```

---

## 3. Decisão de Bibliotecas Leves

O projeto já possui `react`, `react-dom`, `react-router-dom`, `lucide-react` e `vite` instalados. Para manter o bundle enxuto e evitar acoplamento prematuro ou bibliotecas abandonadas, adotam-se as seguintes decisões:

| Categoria | Decisão | Justificativa Técnica |
| :--- | :--- | :--- |
| **Ícones** | `lucide-react` *(já instalado)* | Conjunto leve, tree-shakeable e consistente para toda a interface. |
| **Validação de Formulários** | `zod` + `react-hook-form` + `@hookform/resolvers` | Elimina dezenas de linhas manuais de `useState`/`errors`/`validateField` presentes no legado, centraliza regras em `src/schemas/` (garantindo consistência entre Login, Cadastro, Recuperação e Perfil) e oferece alta performance com re-renders mínimos. |
| **Máscaras de Input** | Zero dependência externa (`src/utils/masks.js`) | As máscaras do domínio são simples e estáveis (telefone, CPF, CNPJ). Funções puras (~40 linhas) evitam conflitos com versões recentes do React e não adicionam peso ao bundle. |
| **Notificações / Toasts** | `sonner` | Biblioteca mínima (~3 KB gzipped), acessível e declarativa (`toast.success`, `toast.error`). Substitui todos os `alert()` nativos e banners acoplados a `setTimeout(..., 2470)` do legado. |
| **Estilização** | CSS Modules + CSS Custom Properties (`tokens.css`) | Suporte nativo no Vite sem configuração extra, escopo local automático (elimina conflitos de classes como `.home-ong-*` vs `.home-usuario-*`) e permite aplicar todo o Design System na Fase 09 apenas refinando `tokens.css` e os componentes de `src/components/ui/`. |
| **Cliente HTTP** | `fetch` nativo encapsulado (`src/services/httpClient.js`) | Substitui o uso misto de `axios` + `fetch` do legado, remove dependência extra e padroniza headers, autenticação Bearer, timeout e parsing de erros. |

Resumo de novas instalações necessárias (Fase 01):

```bash
npm install zod react-hook-form @hookform/resolvers sonner
```

---

## 4. Estratégia de Unificação (Layouts, Navegação e Páginas)

No legado, existiam 21 rotas, 6 navbars distintas e duplicação quase integral entre `pagesOng/` e `pagesUsuario/`, além de 3 cópias de `SobreNos` e 3 implementações isoladas de `MeuPerfil`.

### 4.1 Unificação de Layouts e Navegação (6 Navbars → 3 Layouts)

| Legado (`legacy-src`) | v2 (`src/layouts/`) | Responsabilidade |
| :--- | :--- | :--- |
| `Navbar` (Landing) | `PublicLayout` | Exibe links de âncora (`#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios`) e ações **Entrar** (`/login`) e **Cadastrar-se** (`/cadastro`). |
| `navbarHud` + `navbarRegister` | `AuthLayout` | Header minimalista com Logo Mesa+ (`/`), título opcional da etapa e ação contextual (Entrar ou Voltar). |
| `NavbarEmpresa` + `NavbarOng` + `NavbarUsuario` | `AppLayout` + `AppNavbar` | Barra única orientada ao `user.tipo` via `src/config/navigation.js`, incluindo indicação do perfil ativo e botão **Sair** (Logout). |

**Mapa de Navegação por Perfil (`src/config/navigation.js`):**

* **`empresa`:**
  * Meus Alimentos → `/app/empresa/alimentos`
  * Cadastrar Alimento → `/app/empresa/alimentos/novo`
  * Sobre Nós → `/app/sobre-nos`
  * Meu Perfil → `/app/perfil`
* **`ong` e `usuario` (beneficiários):**
  * Catálogo → `/app/catalogo`
  * Meus Pedidos → `/app/pedidos`
  * Favoritos → `/app/favoritos`
  * Sobre Nós → `/app/sobre-nos`
  * Meu Perfil → `/app/perfil`

### 4.2 Mapa de Rotas Unificadas da v2

| Rota v2 | Página | Layout | Acesso / Perfis Permitidos | Substitui no Legado |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `LandingPage` | `PublicLayout` | Público | `/` |
| `/login` | `LoginPage` | `AuthLayout` | `PublicOnlyRoute` | `/login` |
| `/cadastro` | `HudCadastrosPage` | `AuthLayout` | `PublicOnlyRoute` | `/hudCadastros` |
| `/cadastro/:tipo` | `CadastroPage` | `AuthLayout` | `PublicOnlyRoute` (`usuario`, `empresa`, `ong`) | `/cadastroPessoa`, `/cadastroEmpresa`, `/cadastroOng` |
| `/recuperar-senha` | `RecuperarSenhaPage` | `AuthLayout` | Público / Híbrido (etapa de nova senha também acessível autenticado) | `/recuperarSenhaParteEmail`, `/recuperarSenhaParteCodigo`, `/recuperarNovaSenha` |
| `/app/sobre-nos` | `SobreNosPage` | `AppLayout` | `empresa`, `ong`, `usuario` | `/sobreNosEmpresa`, `/sobreNosOng`, `/sobreNosUsuario` |
| `/app/perfil` | `MeuPerfilPage` | `AppLayout` | `empresa`, `ong`, `usuario` | `/meuPerfilEmpresa`, `/meuPerfilOng`, `/meuPerfilUsuario` |
| `/app/catalogo` | `CatalogoPage` | `AppLayout` | `ong`, `usuario` | `/homeOng`, `/homeUsuario` |
| `/app/pedidos` | `MeusPedidosPage` | `AppLayout` | `ong`, `usuario` | `/meusAlimentosOng`, `/meusAlimentosUsuario` |
| `/app/favoritos` | `FavoritosPage` | `AppLayout` | `ong`, `usuario` | `/favoritosOng`, `/favoritosUsuario` |
| `/app/empresa/alimentos` | `MeusAlimentosEmpresaPage` | `AppLayout` | `empresa` | Seção "Meus Alimentos Cadastrados" em `/meuPerfilEmpresa` |
| `/app/empresa/alimentos/novo` | `CadastrarAlimentoPage` | `AppLayout` | `empresa` | `/cadastrarAlimentosEmpresa` |
| `*` | `NotFoundPage` | `PublicLayout` | Público | *(inexistente no legado)* |

### 4.3 Como as Diferenças entre Perfis São Tratadas sem Duplicar Páginas

* **Catálogo, Pedidos e Favoritos (`ong` vs. `usuario`):** os componentes consomem `useAuth()` e repassam `{ solicitanteTipo: user.tipo, solicitanteId: user.id }` para os serviços. Nenhuma página precisa de variantes por perfil.
* **Gestão de Alimentos da Empresa (`/app/empresa/alimentos`):** desacoplada do perfil já na Fase 05 em `MeusAlimentosEmpresaPage`, exibindo listagem paginada dos alimentos da empresa logada, exclusão e abertura do `AlimentoModal` com `canEdit={true}`.
* **Meu Perfil (`empresa` vs. `ong` vs. `usuario`):** focado exclusivamente nos dados cadastrais da conta:
  * **Estrutura comum:** foto de perfil (`ImageUpload`), dados básicos (`nome`, `email`, `telefone`), ações (`Editar`, `Cancelar`, `Salvar`) e card **Alterar Senha** (redireciona para `/recuperar-senha` no fluxo autenticado).
  * **Blocos condicionais controlados por `user.tipo`:**
    * `usuario`: exibe campo `CPF` (somente leitura, mascarado).
    * `ong`: exibe apenas dados de contato da organização.
    * `empresa`: exibe campo `CNPJ/MEI` (somente leitura, mascarado) e campo editável `endereco`.
* **Pós-login (rota padrão por perfil em `DEFAULT_ROUTE_BY_ROLE`):**
  * `empresa` → `/app/empresa/alimentos`
  * `ong` e `usuario` → `/app/catalogo`

---

## 5. Schemas e Contratos das Entidades (Prontos para MySQL + Node.js + Cloudinary)

### 5.1 Convenções Gerais de Contrato

* **Formato no Front-end / JSON da API:** `camelCase` consistente em payloads e respostas. O mapeamento para colunas `snake_case` do MySQL fica documentado abaixo para o futuro back-end em Node.js (Render).
* **Tipos de Perfil (`UserRole`):** `'usuario' | 'empresa' | 'ong'`.
* **Documentos e Telefones:** armazenados sempre apenas com dígitos no serviço/banco (`cpf` com 11 dígitos, `cnpjMei` com 14 dígitos, `telefone` com 10 ou 11 dígitos) e formatados apenas na camada de UI.
* **Datas:** datas civis (como validade de alimento) em `YYYY-MM-DD`; timestamps em ISO 8601 UTC (`YYYY-MM-DDTHH:mm:ss.sssZ`).
* **Segurança:** o campo `senha` existe apenas em payloads de entrada (`POST` cadastro/login e `PUT` redefinição de senha) e nunca é retornado nos objetos de sessão ou perfil (corrigindo a exposição de hash e o envio de `senha: ""` do legado).
* **Regras Unificadas de Validação (`src/schemas/`):**
  * **Senha (`commonSchemas.senhaSchema` + `authSchemas.getPasswordCriteria`):** entre `10` e `14` caracteres, exigindo ao menos 1 letra maiúscula (`/[A-Z]/`), 1 letra minúscula (`/[a-z]/`) e 1 caractere especial (`/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/`). `cadastroSchemas.js` (Fase 04) deve apenas importar e reutilizar `senhaSchema` e `getPasswordCriteria`, sem reescrever regex; `perfilSchemas.js` (Fase 08) não inclui campo de senha (a troca ocorre exclusivamente via `/recuperar-senha`).
  * **Nome (`commonSchemas.nomeSchema`):** `trim()`, mínimo de `2` e máximo de `100` caracteres (`VARCHAR(100)`). `cadastroSchemas.js` e `perfilSchemas.js` **não** devem herdar as travas legadas de `maxLength={15}` (em empresa) nem a obrigatoriedade de inicial maiúscula (`/^[A-ZÀ-ÖØ-Þ]/`).
* **Regra de Unicidade de Contas (Cadastro e Edição):**
  * **E-mail por perfil (`tipo + email`):** como o banco possui tabelas independentes (`tbl_usuarios`, `tbl_empresas`, `tbl_ongs`) com `UNIQUE (email)` por tabela e o login/recuperação exigem o seletor `tipo`, `authMock.js` e `perfilMock.js` validam duplicidade de e-mail **apenas dentro do mesmo perfil** (permitindo que a mesma pessoa mantenha contas distintas em perfis diferentes com o mesmo e-mail).
  * **Documentos únicos por tabela:** `cpf` é único em `tbl_usuarios` e `cnpjMei` (`cnpj_mei`) é único em `tbl_empresas`. Em caso de duplicidade, os adaptadores lançam `AppError` com `code: 'CONFLICT'`, `status: 409` e `fieldErrors` no respectivo campo (`email`, `cpf` ou `cnpjMei`).
* **Mídia Padrão Cloudinary (`MediaAsset`):** toda imagem de perfil ou alimento usa exclusivamente o objeto abaixo (ou `null` quando não houver imagem):

```js
/**
 * @typedef {Object} MediaAsset
 * @property {string} url       - URL segura retornada pelo Cloudinary (ou Data URL/mock em modo local)
 * @property {string} publicId  - Identificador único no Cloudinary para substituição/exclusão (ex: "mesaplus/alimentos/abc123")
 */
```

*Mapeamento MySQL para mídias:* colunas `foto_url VARCHAR(500) NULL` + `foto_public_id VARCHAR(255) NULL` (em contas) e `imagem_url VARCHAR(500) NULL` + `imagem_public_id VARCHAR(255) NULL` (em alimentos), serializadas pela API Node.js como `{ url, publicId } | null`.

### 5.2 Entidade `Usuario` (Pessoa Física)
Tabela MySQL prevista: `tbl_usuarios`

```js
/**
 * @typedef {Object} Usuario
 * @property {number} id
 * @property {'usuario'} tipo
 * @property {string} nome             // VARCHAR(100) NOT NULL
 * @property {string} email            // VARCHAR(120) NOT NULL UNIQUE
 * @property {string} cpf              // CHAR(11) NOT NULL UNIQUE (somente dígitos)
 * @property {string} telefone         // VARCHAR(11) NOT NULL (somente dígitos)
 * @property {MediaAsset | null} foto  // foto_url, foto_public_id
 * @property {string} createdAt        // TIMESTAMP
 * @property {string} updatedAt        // TIMESTAMP
 */
```
* **Payload de Cadastro (`POST /usuarios`):** `{ nome, email, senha, cpf, telefone }`
* **Payload de Atualização (`PUT /usuarios/:id`):** `{ nome, email, telefone, foto }` *(CPF imutável; senha alterada apenas via endpoint dedicado)*

### 5.3 Entidade `Empresa`
Tabela MySQL prevista: `tbl_empresas`

```js
/**
 * @typedef {Object} Empresa
 * @property {number} id
 * @property {'empresa'} tipo
 * @property {string} nome             // VARCHAR(100) NOT NULL
 * @property {string} email            // VARCHAR(120) NOT NULL UNIQUE
 * @property {string} cnpjMei          // cnpj_mei CHAR(14) NOT NULL UNIQUE (somente dígitos)
 * @property {string} telefone         // VARCHAR(11) NOT NULL (somente dígitos)
 * @property {string} endereco         // VARCHAR(150) NOT NULL
 * @property {MediaAsset | null} foto  // foto_url, foto_public_id
 * @property {string} createdAt        // TIMESTAMP
 * @property {string} updatedAt        // TIMESTAMP
 */
```
* **Payload de Cadastro (`POST /empresas`):** `{ nome, email, senha, cnpjMei, telefone, endereco }`
* **Payload de Atualização (`PUT /empresas/:id`):** `{ nome, email, telefone, endereco, foto }` *(CNPJ/MEI imutável)*
* **Resumo embutido (`EmpresaSummary`):** `{ id, nome, endereco, foto }`

### 5.4 Entidade `Ong`
Tabela MySQL prevista: `tbl_ongs`

```js
/**
 * @typedef {Object} Ong
 * @property {number} id
 * @property {'ong'} tipo
 * @property {string} nome             // VARCHAR(100) NOT NULL
 * @property {string} email            // VARCHAR(120) NOT NULL UNIQUE
 * @property {string} telefone         // VARCHAR(11) NOT NULL (somente dígitos)
 * @property {MediaAsset | null} foto  // foto_url, foto_public_id
 * @property {string} createdAt        // TIMESTAMP
 * @property {string} updatedAt        // TIMESTAMP
 */
```
* **Payload de Cadastro (`POST /ongs`):** `{ nome, email, senha, telefone }`
* **Payload de Atualização (`PUT /ongs/:id`):** `{ nome, email, telefone, foto }`

### 5.5 Entidades Auxiliares: `Categoria` e `TipoPeso`
Tabelas MySQL previstas: `tbl_categorias`, `tbl_tipos_peso`

```js
/**
 * @typedef {Object} Categoria
 * @property {number} id
 * @property {string} nome             // VARCHAR(60) NOT NULL UNIQUE (ex: "Hortifrúti", "Padaria")
 *
 * @typedef {Object} TipoPeso
 * @property {number} id
 * @property {string} tipo             // VARCHAR(20) NOT NULL UNIQUE (ex: "kg", "g", "L", "ml", "un")
 */
```

### 5.6 Entidade `Alimento`
Tabelas MySQL previstas: `tbl_alimentos` + tabela associativa `tbl_alimento_categorias` (`alimento_id`, `categoria_id`)

```js
/**
 * @typedef {'disponivel' | 'esgotado' | 'vencido' | 'inativo'} AlimentoStatus
 *
 * @typedef {Object} Alimento
 * @property {number} id
 * @property {number} empresaId                // id_empresa FK -> tbl_empresas(id)
 * @property {EmpresaSummary} empresa          // JOIN pronto para exibição no card/modal
 * @property {string} nome                     // VARCHAR(60) NOT NULL
 * @property {string} descricao                // VARCHAR(500) NOT NULL
 * @property {string} dataValidade             // data_validade DATE NOT NULL ('YYYY-MM-DD')
 * @property {number} quantidade               // INT UNSIGNED NOT NULL (estoque disponível atual)
 * @property {number} peso                     // DECIMAL(10,2) NOT NULL
 * @property {number} tipoPesoId               // id_tipo_peso FK -> tbl_tipos_peso(id)
 * @property {TipoPeso} tipoPeso               // Objeto único (corrige array tipoPeso[0] do legado)
 * @property {Categoria[]} categorias          // Lista de categorias associadas (mínimo 1)
 * @property {MediaAsset | null} imagem        // imagem_url, imagem_public_id
 * @property {AlimentoStatus} status           // ENUM('disponivel','esgotado','vencido','inativo')
 * @property {string} createdAt
 * @property {string} updatedAt
 */
```
* **Payload de Criação (`POST /alimentos`):** `{ nome, descricao, dataValidade, quantidade, peso, tipoPesoId, categoriaIds: number[], imagem: MediaAsset }`
* **Payload de Edição (`PUT /alimentos/:id`):** `{ nome, descricao, dataValidade, quantidade, peso, tipoPesoId, categoriaIds?: number[], imagem?: MediaAsset }`
* **Filtros de Listagem (`AlimentoFilters`):** `{ categoriaId?: number, empresaId?: number, dataValidadeAte?: string, busca?: string, apenasDisponiveis?: boolean, page?: number, pageSize?: number }` *(filtros combináveis com operador lógico AND)*.
* **Validade Dinâmica e Visibilidade Padrão:** na leitura/listagem (`alimentosMock.js` e futura API), sempre que `dataValidade < hoje` (data local `YYYY-MM-DD`) e o item não estiver `'inativo'`, `status` é recalculado automaticamente para `'vencido'`. No catálogo dos beneficiários (Fase 06), `apenasDisponiveis: true` é o comportamento padrão, ocultando itens `'vencido'`, `'esgotado'` e `'inativo'`.

### 5.7 Entidade Reserva / `Pedido`
Tabela MySQL prevista: `tbl_pedidos`

```js
/**
 * @typedef {'reservado' | 'cancelado'} PedidoStatus
 *
 * @typedef {Object} Pedido
 * @property {number} id
 * @property {'usuario' | 'ong'} solicitanteTipo
 * @property {number} solicitanteId            // id_usuario ou id_ong
 * @property {number} alimentoId               // id_alimento FK -> tbl_alimentos(id)
 * @property {number} empresaId                // id_empresa FK -> tbl_empresas(id)
 * @property {number} quantidade               // INT UNSIGNED NOT NULL (> 0)
 * @property {PedidoStatus} status             // Default: 'reservado'
 * @property {Alimento} alimento               // Dados do alimento + empresa para renderização do card/modal
 * @property {string} createdAt
 * @property {string} updatedAt
 */
```
* **Payload de Criação (`POST /pedidos`):** `{ alimentoId, quantidade }` *(o `solicitanteTipo` e `solicitanteId` são inferidos da sessão autenticada; nasce com `status: 'reservado'`)*.
* **Regra de Consistência de Estoque:**
  * Ao criar um pedido (`'reservado'`), valida `quantidade <= alimento.quantidade` e `alimento.status === 'disponivel'`; decrementa `alimento.quantidade` e atualiza `alimento.status` para `'esgotado'` caso atinja `0`.
  * Ao cancelar um pedido (`DELETE /pedidos/:id`), marca/remove a reserva e estorna `pedido.quantidade` ao `alimento.quantidade`, restaurando `alimento.status` para `'disponivel'` caso `dataValidade >= hoje`.

### 5.8 Entidade `Favorito`
Tabela MySQL prevista: `tbl_favoritos` com `UNIQUE (solicitante_tipo, solicitante_id, id_empresa)`

```js
/**
 * @typedef {Object} Favorito
 * @property {number} id
 * @property {'usuario' | 'ong'} solicitanteTipo
 * @property {number} solicitanteId
 * @property {number} empresaId                // id_empresa FK -> tbl_empresas(id)
 * @property {Empresa} empresa                 // Dados completos da empresa para card e modal
 * @property {string} createdAt
 */
```
* **Payload de Adição (`POST /favoritos`):** `{ empresaId }` *(idempotente ou retorna erro amigável `ALREADY_FAVORITED`)*
* **Remoção (`DELETE /favoritos/:id`):** remove o vínculo pelo `id` do favorito.

### 5.9 Contratos Transversais (Autenticação, Recuperação, Paginação e Erros)

```js
/**
 * Payload de entrada do login (POST /auth/login)
 * @typedef {Object} LoginCredentials
 * @property {string} email
 * @property {string} senha
 * @property {'usuario' | 'empresa' | 'ong'} tipo
 */

/**
 * Resposta padrão de autenticação (POST /auth/login)
 * @typedef {Object} AuthSession
 * @property {string} token                    // JWT no back-end real; token simulado no mock
 * @property {Usuario | Empresa | Ong} user    // Nunca inclui senha
 */

/**
 * Contratos do authService (implementados nas Fases 02–03 e estendidos na Fase 04):
 * - login({ email, senha, tipo }) -> POST /auth/login -> Promise<AuthSession>
 * - logout() -> POST /auth/logout -> Promise<{ ok: boolean }>
 * - register(tipo, payload) -> POST /usuarios | /empresas | /ongs -> Promise<Usuario | Empresa | Ong> (sem senha; Fase 04)
 * - requestPasswordReset({ email, tipo }) -> POST /auth/recuperar-senha/enviar-codigo
 *     -> Promise<{ sent: boolean, expiresInMinutes: number, mockCode?: string }>
 * - verifyResetCode({ email, tipo, codigo }) -> POST /auth/recuperar-senha/validar-codigo
 *     -> Promise<{ verified: boolean, resetToken: string }>
 * - resetPassword({ email?, tipo, novaSenha, resetToken?, userId? }) -> PUT /auth/recuperar-senha/redefinir
 *     -> Promise<{ updated: boolean }>
 *     (Fluxo híbrido: autorizado por resetToken na recuperação pública em 3 etapas
 *      ou pelo Bearer/sessão ativa quando acionado por usuário autenticado vindo de /app/perfil)
 */

/**
 * Resposta padrão paginada (GET /alimentos, /pedidos, /favoritos, /empresas/:id/alimentos)
 * @template T
 * @typedef {Object} PaginatedResponse
 * @property {T[]} items
 * @property {{ page: number, pageSize: number, totalItems: number, totalPages: number }} pagination
 */

/**
 * Erro padronizado lançado por ambos os adaptadores (mock e http)
 * @typedef {Object} AppErrorShape
 * @property {string} code                     // ex: 'UNAUTHORIZED', 'VALIDATION_ERROR', 'NOT_FOUND', 'CONFLICT', 'OUT_OF_STOCK'
 * @property {number} status                   // HTTP status (400, 401, 403, 404, 409, 422, 500)
 * @property {string} message                  // Mensagem pronta para exibição no toast
 * @property {Record<string, string>} [fieldErrors]
 */
```

---

## 6. Padrão da Camada `src/services/` e Alternância via `VITE_USE_MOCKS`

Toda comunicação de dados segue o padrão **Facade + Adapter**. Os componentes importam apenas a facade (ex.: `alimentosService`), ignorando completamente se a origem é `localStorage` ou HTTP.

### 6.1 Variáveis de Ambiente (`.env.example`)

```env
# Alterna entre adaptadores mockados (true) e API Node.js no Render (false)
VITE_USE_MOCKS=true

# Latência artificial em ms para testar estados de loading no modo mock (0 desativa)
VITE_MOCK_DELAY_MS=300

# URL base da API Node.js (utilizada quando VITE_USE_MOCKS=false)
VITE_API_URL=http://localhost:8080/v1/mesa-plus
```

### 6.2 Leitura Centralizada (`src/config/env.js`)

```js
export const env = {
  useMocks: import.meta.env.VITE_USE_MOCKS !== 'false',
  mockDelayMs: Number(import.meta.env.VITE_MOCK_DELAY_MS ?? 300),
  apiUrl: (import.meta.env.VITE_API_URL || 'http://localhost:8080/v1/mesa-plus').replace(/\/$/, ''),
};
```

### 6.3 Exemplo do Padrão Facade (`src/services/alimentosService.js`)

```js
import { env } from '../config/env';
import * as mockAdapter from './adapters/mock/alimentosMock';
import * as httpAdapter from './adapters/http/alimentosHttp';

const adapter = env.useMocks ? mockAdapter : httpAdapter;

export const alimentosService = {
  list: (filters) => adapter.list(filters),
  getById: (id) => adapter.getById(id),
  listByEmpresa: (empresaId, pagination) => adapter.listByEmpresa(empresaId, pagination),
  create: (payload) => adapter.create(payload),
  update: (id, payload) => adapter.update(id, payload),
  remove: (id) => adapter.remove(id),
};
```

### 6.4 Regras dos Adaptadores

* **`mockStorage.js` (Persistência Local):**
  * Mantém o banco mockado sob chave versionada `mesaplus_v2_db_v1` no `localStorage`, inicializado automaticamente a partir de `src/mocks/seedData.js`.
  * Expõe helpers `readDb()`, `writeDb(nextDb)`, `nextId(collection)`, `withDelay(fn)` e `resetMockDb()` (útil para QA durante o desenvolvimento).
  * Trata estouro de armazenamento (`QuotaExceededError`) em `writeDb(nextDb)` lançando `AppError` padronizado (`code: 'STORAGE_QUOTA_EXCEEDED'`, `status: 500`).
  * A sessão autenticada fica isolada em `mesaplus_v2_session` (gerenciada exclusivamente por `authService` / `AuthContext`), eliminando chaves soltas no `localStorage` como `email`, `id` e `userType` do legado.
* **`httpClient.js` (Futuro Back-end Render):**
  * Injeta automaticamente `Authorization: Bearer <token>` a partir da sessão ativa.
  * Converte erros de rede e respostas `!res.ok` na mesma classe `AppError` usada pelos mocks.
  * Trata `401 Unauthorized` disparando evento de expiração de sessão para logout limpo.
* **`mediaService.js` (Padrão Cloudinary):**
  * Em modo mock (`mediaMock.js`): valida tipo (`image/png`, `image/jpeg`, `image/webp`) e tamanho máximo (`5 MB`), executa **redimensionamento e compressão obrigatórios via `<canvas>`** (dimensão máxima de `600px`, saída `image/webp` com fallback `image/jpeg` na qualidade `0.65`) para proteger a cota de ~5 MB do `localStorage`, e retorna `{ url, publicId: "mesaplus/mock/<folder>/<timestamp>-<rand>" }`.
  * Em modo API real (`mediaHttp.js`): envia `FormData` para `POST ${apiUrl}/uploads/imagem` (o back-end Node.js realiza o upload autenticado no Cloudinary e devolve `{ url, publicId }`) e `DELETE ${apiUrl}/uploads/imagem?publicId=...` (via query string `{ query: { publicId } }`, evitando barras de IDs como `"mesaplus/alimentos/abc123"` em parâmetros de rota do Express) — mantendo segredos do Cloudinary 100% no servidor.
* **`alimentosMock.js` (Validade Dinâmica):**
  * Ao ler alimentos do `mockStorage`, recalcula dinamicamente `status: 'vencido'` sempre que `dataValidade < hoje` (para itens não `'inativo'`), garantindo consistência mesmo dias após o seed inicial ter sido salvo no navegador.

---

## 7. Roadmap de Implementação (Fases 01 a 10)

Cada fase foi dimensionada para ser planejada individualmente em `docs/planos/XX-nome.md` e executada com segurança pelo agente no repositório local. O Design System e o refinamento visual ficam dedicados à Fase 09, garantindo que todas as regras de negócio, fluxos e contratos estejam estáveis antes da estilização final.

| Fase | Arquivo de Plano | Escopo Principal | Critério Macro de Conclusão |
| :--- | :--- | :--- | :--- |
| **00** *(Concluída)* | — | Setup do projeto React + Vite, isolamento de `legacy-src/`, extração de `MESAPLUS_SPEC.md` e criação de `ARQUITETURA.md`. | Documentação base e ambiente prontos. |
| **01** *(Concluída)* | `01-fundacao-servicos-base.md` | Instalação das libs leves (`zod`, `react-hook-form`, `@hookform/resolvers`, `sonner`), `config/env.js`, `styles/` (reset + tokens neutros), `utils/` (`masks`, `validators` CPF/CNPJ, `formatters`, `errors`), `schemas/commonSchemas.js`, `mocks/seedData.js`, `services/mockStorage.js`, `services/httpClient.js`, `services/mediaService.js` e `services/catalogoAuxService.js`. | Build verde; banco mockado populado e acessível; utilitários e upload mockado testáveis. |
| **02** *(Concluída)* | `02-auth-context-rotas-layouts.md` | `authService` (mock + stub HTTP), `AuthContext` + `useAuth`, `ProtectedRoute`, `PublicOnlyRoute`, `config/navigation.js`, `PublicLayout`, `AuthLayout`, `AppLayout` + `AppNavbar` (com Logout), `router.jsx` completo com páginas placeholder e `NotFoundPage`, primitivos básicos em `components/ui/` (`Button`, `Input`, `Select`, `Card`, `Spinner`). | Navegação, proteção de rotas por perfil e login/logout programático validados. |
| **03** *(Concluída)* | `03-publico-login-recuperacao.md` | `LandingPage` + `SobreNosContent` (âncoras funcionais), `LoginPage` (validação Zod unificada + toasts Sonner + redirecionamento por perfil) e `RecuperarSenhaPage` (fluxo híbrido em 3 etapas: e-mail → código mockado → nova senha com regras unificadas). | Fluxo público, login dos 3 perfis seed e recuperação de senha ponta a ponta funcionando. |
| **04** | `04-cadastros-perfis.md` | `HudCadastrosPage` e `CadastroPage` unificada (`/cadastro/:tipo` para `usuario`, `empresa`, `ong`) com `cadastroSchemas.js` (reutilizando `senhaSchema`/`getPasswordCriteria` e `nomeSchema` sem travas legadas), máscaras de telefone/CPF/CNPJ, validação de dígitos verificadores, unicidade de `email` por perfil (`tipo + email`), `cpf` e `cnpjMei`, e persistência via `authService.register` no `mockStorage`. | Qualquer novo cadastro (dos 3 perfis) valida duplicidade por perfil/documento, persiste no mock e permite login imediato. |
| **05** | `05-gestao-alimentos-empresa.md` | `alimentosService` (com recálculo dinâmico `dataValidade < hoje → 'vencido'` em `alimentosMock.js`), `alimentoSchemas.js`, `components/ui/ImageUpload`, `AlimentoForm`, `MeusAlimentosEmpresaPage` (`/app/empresa/alimentos`, home pós-login da `empresa`), `CadastrarAlimentoPage` (`/app/empresa/alimentos/novo`) e `AlimentoModal` em modo edição (`canEdit={true}`), com atualização reativa (sem `window.location.reload()`). | Empresa acessa sua home de alimentos após login, cadastra, edita e remove alimentos com foto comprimida `{ url, publicId }`. |
| **06** | `06-catalogo-filtros-empresas.md` | `empresasService`, `usePagination`, `useDebounce`, `CatalogoPage` unificada (`ong` e `usuario`, ocultando itens vencidos/esgotados por padrão via `apenasDisponiveis: true`), `FiltrosCatalogo` (filtros combináveis por categoria, empresa, data de validade e busca), `CarrosselEmpresas`, `EmpresaCard`, `EmpresaModal` (com detalhe lateral de alimento), `AlimentoCard` e `Pagination`. | ONG e Usuário navegam no catálogo apenas com itens disponíveis por padrão, combinam filtros, paginam e inspecionam empresas/alimentos. |
| **07** | `07-pedidos-e-favoritos.md` | `pedidosService` (status MVP `'reservado' | 'cancelado'`), `favoritosService`, fluxo de reserva no `AlimentoModal` (controle de quantidade + decremento de estoque + redirecionamento para `/app/pedidos`), `MeusPedidosPage` (listagem + cancelamento com estorno de estoque) e `FavoritosPage` (favoritar pelo `EmpresaModal`, prevenção de duplicidade e remoção). | Reservas (`'reservado'`) e cancelamentos (`'cancelado'`) alteram estoque em tempo real; pedidos e favoritos operam isolados por conta (`ong` e `usuario`). |
| **08** | `08-perfil-unificado-sobre-nos.md` | `perfilService`, `perfilSchemas.js` (reutilizando `commonSchemas`, sem campo de senha), `MeuPerfilPage` focada exclusivamente nos dados cadastrais dos 3 perfis (campos específicos por role, alteração/remoção de foto via `mediaService`, atalho seguro para alteração de senha em `/recuperar-senha`) e `SobreNosPage` autenticada. | Edição cadastral de perfil (com validação de e-mail único no perfil), atualização da sessão em tempo real e `SobreNosPage` funcionando. |
| **09** | `09-design-system-responsividade.md` | Definição final da identidade visual em `src/styles/tokens.css` (paleta, tipografia, espaçamentos, bordas, sombras), refinamento completo de `components/ui/` (`EmptyState`, `Badge`, `Modal`, estados de foco/hover/erro), responsividade mobile/tablet/desktop, revisão de acessibilidade (ARIA, contraste, teclado) e **higiene de assets** (qualquer imagem reaproveitada do legado copiada e otimizada em SVG/WebP para `src/assets/images/`, zero importações de `legacy-src/` e remoção de assets residuais de template). | Interface final polida, leve, responsiva e coerente em todas as resoluções e perfis. |
| **10** | `10-qa-preparacao-api-deploy-vercel.md` | Auditoria completa dos contratos `adapters/http/*` e `httpClient.js` (prontidão para Node.js no Render + MySQL no TiDB Cloud + Cloudinary), checklist E2E nos 3 perfis, limpeza de logs/código morto, validação de `npm run build` e `vercel.json` (fallback SPA), documentação final de contrato/virada (`VITE_USE_MOCKS=false`) e deploy em produção na Vercel. | Aplicação publicada na Vercel sem erros de console/build e pronta para plugar a stack Render + TiDB Cloud (MySQL) + Cloudinary. |