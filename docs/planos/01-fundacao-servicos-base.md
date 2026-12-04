# Plano 01 — Fundação e Serviços Base

## 1. Objetivo

Estabelecer a fundação técnica do **MesaPlus v2**: instalar as bibliotecas leves homologadas, configurar leitura centralizada de ambiente, criar a base de estilos neutros, utilitários puros (máscaras, validadores reais de CPF/CNPJ, formatadores e `AppError`), schemas Zod compartilhados, seed e persistência local versionada (`mockStorage`), cliente HTTP nativo e os dois serviços base (`mediaService` no padrão Cloudinary `{ url, publicId }` e `catalogoAuxService`), deixando a infraestrutura validável e pronta para a Fase 02.

## 2. Pré-requisitos e Estado Esperado

* Fase 00 concluída conforme `docs/STATUS.md`: projeto React + Vite + React Router + Lucide configurado fora do OneDrive, `.env.example`, `vercel.json`, `.gitignore` e `.agent/rules/mesaplus.md` presentes na raiz.
* Código legado isolado em `legacy-src/` (somente leitura).
* `docs/MESAPLUS_SPEC.md` e `docs/ARQUITETURA.md` disponíveis para consulta.



## 3. Referências no Legado (Somente Leitura)

* `legacy-src/pages/CadastroEmpresa/CadastroEmpresa.jsx`, `CadastroOng.jsx` e `CadastroPessoa.jsx` — consultar regras de máscaras (`maskPhone`, `maskCPF`, `maskCNPJ`) e critérios de senha/e-mail; **corrigir** divergências de tamanho máximo, unificar lista de caracteres especiais e ativar a validação real de dígitos verificadores de CPF (comentada no legado) e CNPJ.


* `legacy-src/pages/RecuperarNovaSenha/RecuperarNovaSenha.jsx` — consultar critérios de senha; **corrigir** regex restrita de caracteres especiais (`/[!@#$%^&*]/`) usando a regra unificada em `commonSchemas.js`.


* `legacy-src/pagesEmpresa/cadastrarAlimentosEmpresa/cadastrarAlimentosEmpresa.jsx` — consultar validação de data futura e tipos MIME aceitos (`image/png`, `image/jpeg`, `image/webp`); **corrigir** nomes de variáveis invertidos ao parsear `YYYY-MM-DD` e **ignorar completamente** toda lógica de Azure Blob Storage / `SAS_TOKEN`.


* `legacy-src/pagesEmpresa/meuPerfilEmpresa/meuPerfilEmpresa.jsx` — **ignorar** `URL_FOTO_PADRAO` (`image2url.com`) e substituir por placeholders SVG locais em `src/assets/images/`.



## 4. Arquivos a Criar ou Alterar em `src/`

* `[ALTERAR] package.json` — instalar dependências via `npm install zod react-hook-form @hookform/resolvers sonner`.


* `[ALTERAR] .env.example` — garantir as variáveis `VITE_USE_MOCKS=true`, `VITE_MOCK_DELAY_MS=300` e `VITE_API_URL=http://localhost:8080/v1/mesa-plus` (Seção 6.1 de `ARQUITETURA.md`).


* `[CRIAR] src/config/env.js` — leitura tipada e centralizada das variáveis de ambiente (Seção 6.2 de `ARQUITETURA.md`).


* `[CRIAR] src/assets/images/placeholder-avatar.svg` — placeholder vetorial neutro local para avatares sem foto.


* `[CRIAR] src/assets/images/placeholder-alimento.svg` — placeholder vetorial neutro local para alimentos sem imagem.


* `[CRIAR] src/styles/reset.css` — reset CSS mínimo (`box-sizing`, margens, mídia fluida, herança tipográfica em controles de formulário).


* `[CRIAR] src/styles/tokens.css` — tokens CSS neutros (cores acromáticas + erro/sucesso básicos, tipografia de sistema, `--space-*`, `--radius-*`, `--z-*`), comentados como base provisória para a Fase 09.


* `[CRIAR] src/styles/global.css` — estilos globais base, foco acessível (`:focus-visible`) e classe utilitária `.sr-only`.


* `[ALTERAR] src/main.jsx` — importar `./styles/reset.css`, `./styles/tokens.css` e `./styles/global.css` (nesta ordem) antes de montar `<App/>`.
* `[CRIAR] src/utils/errors.js` — classe `AppError` (Seção 5.9 de `ARQUITETURA.md`) e helpers `isAppError` e `normalizeError`.


* `[CRIAR] src/utils/masks.js` — funções puras `unmaskDigits`, `maskPhone`, `maskCPF` e `maskCNPJ`.


* `[CRIAR] src/utils/validators.js` — `isValidCPF`, `isValidCNPJ` (algoritmo completo de dígitos verificadores) e `isDateTodayOrFuture`.


* `[CRIAR] src/utils/formatters.js` — `formatDateBR`, `formatPeso` e `formatStatus`.


* `[CRIAR] src/schemas/commonSchemas.js` — schemas Zod reutilizáveis para campos comuns de todo o domínio.


* `[CRIAR] src/mocks/seedData.js` — factory `createSeedData()` com dados iniciais realistas e normalizados para todas as coleções (Seção 5 de `ARQUITETURA.md`).


* `[CRIAR] src/services/mockStorage.js` — persistência em `localStorage` sob a chave `mesaplus_v2_db_v1`, controle de IDs, delay simulado e reset seguro.


* `[CRIAR] src/services/httpClient.js` — cliente `fetch` nativo com Bearer token, suporte a JSON/`FormData`, timeout e conversão de falhas em `AppError`.


* `[CRIAR] src/services/adapters/mock/mediaMock.js` — validação MIME/tamanho, redimensionamento em `<canvas>` e retorno `{ url, publicId }`.


* `[CRIAR] src/services/adapters/http/mediaHttp.js` — stub HTTP pronto para `POST /uploads/imagem` (`FormData`) e `DELETE /uploads/imagem/:publicId`.


* `[CRIAR] src/services/mediaService.js` — facade com alternância via `env.useMocks`.


* `[CRIAR] src/services/adapters/mock/catalogoAuxMock.js` — leitura de categorias e tipos de peso a partir do `mockStorage`.


* `[CRIAR] src/services/adapters/http/catalogoAuxHttp.js` — stub HTTP pronto para `GET /categorias` e `GET /tipos-peso`.


* `[CRIAR] src/services/catalogoAuxService.js` — facade com alternância via `env.useMocks`.


* `[ALTERAR] src/App.jsx` — painel mínimo temporário de verificação da Fase 01 (testes interativos de utilitários, seed/reset do banco mockado, `catalogoAuxService` e upload/remoção no `mediaService`), a ser substituído pelo roteador na Fase 02.

## 5. Contratos de Dados e Serviços (`src/services/`)

Seguir integralmente os contratos da Seção 5 (`MediaAsset`, `Usuario`, `Empresa`, `Ong`, `Categoria`, `TipoPeso`, `Alimento`, `Pedido`, `Favorito`, `AppErrorShape`) e o padrão Facade + Adapter da Seção 6 de `ARQUITETURA.md`.

### 5.1 Chaves de Storage e Estrutura do Seed (`mockStorage.js` + `seedData.js`)

* `DB_STORAGE_KEY = 'mesaplus_v2_db_v1'` e `SESSION_STORAGE_KEY = 'mesaplus_v2_session'`.


* **Segregação de senha no seed:** armazenar senhas exclusivamente na coleção interna `credenciais` (`{ id, role, userId, email, senha }`), mantendo `usuarios`, `empresas` e `ongs` livres do campo `senha` (conforme Seção 5.1 de `ARQUITETURA.md`); incluir também `recoveryCodes: []` para uso na Fase 03.


* **Seed mínimo realista (`createSeedData()`):** 2 `usuarios` (CPFs válidos), 3 `empresas` (CNPJs válidos e endereços completos), 2 `ongs`, 6+ `categorias` (Hortifrúti, Padaria, Laticínios, Grãos e Cereais, Bebidas, Mercearia), 5 `tiposPeso` (`kg`, `g`, `L`, `ml`, `un`), 6+ `alimentos` (normalizados com `empresaId`, `tipoPesoId`, `categoriaIds`, datas de validade dinâmicas relativas à data atual e ao menos 1 alimento `esgotado`), 2 `pedidos` e 2 `favoritos`.
* **Assinaturas de `src/services/mockStorage.js`:**

```js
export const DB_STORAGE_KEY = 'mesaplus_v2_db_v1';
export const SESSION_STORAGE_KEY = 'mesaplus_v2_session';
export function readDb();
export function writeDb(nextDb);
export function nextId(collection); // number (max id + 1)
export function withDelay(fn, delayMs); // usa env.mockDelayMs por padrão
export function resetMockDb(); // restaura createSeedData() no localStorage

```

### 5.2 Utilitários e Schemas Comuns

* **`src/utils/errors.js`:** `class AppError extends Error` com `{ code, status, message, fieldErrors }`, `isAppError(error)` e `normalizeError(error)`.
* **`src/utils/masks.js`:** `unmaskDigits(value)`, `maskPhone(value)`, `maskCPF(value)`, `maskCNPJ(value)`.
* **`src/utils/validators.js`:** `isValidCPF(value)`, `isValidCNPJ(value)`, `isDateTodayOrFuture(isoDate)`.
* **`src/utils/formatters.js`:** `formatDateBR(dateStr)` (tratar `YYYY-MM-DD` sem deslocamento de timezone UTC), `formatPeso(peso, tipoPeso)`, `formatStatus(status)`.
* **`src/schemas/commonSchemas.js`:** exportar `nomeSchema` (trim, 2–100 chars, início com letra maiúscula), `emailSchema` (trim, formato válido, máx. 120), `senhaSchema` (10–14 chars, 1 maiúscula, 1 minúscula, 1 caractere especial `/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/`), `telefoneSchema` (10–11 dígitos), `cpfSchema` (11 dígitos + `isValidCPF`), `cnpjMeiSchema` (14 dígitos + `isValidCNPJ`), `enderecoSchema` (trim, 5–150 chars, exige letras), `dataFuturaSchema` (`YYYY-MM-DD` + `isDateTodayOrFuture`) e `mediaAssetSchema` (`{ url, publicId }`).

### 5.3 Cliente HTTP e Serviços Base

* **`src/services/httpClient.js`:**

```js
export async function request(path, { method, body, headers, query, timeoutMs } = {});
export const httpClient = { request, get, post, put, patch, del };

```

* Lê `token` de `SESSION_STORAGE_KEY` e injeta `Authorization: Bearer <token>`.
* Não sobrescreve `Content-Type` quando `body instanceof FormData`.
* Converte erro de rede, abort/timeout (`15000ms`) e respostas `!res.ok` em `AppError`.
* Em HTTP `401`, dispara `window.dispatchEvent(new CustomEvent('mesaplus:unauthorized'))`.


* **`src/services/mediaService.js`:**

```js
export const mediaService = {
  uploadImage: (file, options) => adapter.uploadImage(file, options), // options?: { folder?: string } -> Promise<MediaAsset>
  removeImage: (publicId) => adapter.removeImage(publicId),           // -> Promise<{ removed: boolean, publicId: string }>
};

```

* `mediaMock.js`: aceita apenas `image/png`, `image/jpeg` e `image/webp` até 5 MB; redimensiona via `<canvas>` (máx. 800px, compressão ~0.75) para preservar cota do `localStorage`; retorna `{ url: dataUrl, publicId: 'mesaplus/mock/<folder>/<timestamp>-<rand>' }`.


* `mediaHttp.js`: `POST /uploads/imagem` (`FormData` com `file` e `folder`) e `DELETE /uploads/imagem/:publicId` (com `encodeURIComponent(publicId)`).


* **`src/services/catalogoAuxService.js`:**

```js
export const catalogoAuxService = {
  listCategorias: () => adapter.listCategorias(), // GET /categorias -> Promise<Categoria[]>
  listTiposPeso: () => adapter.listTiposPeso(),   // GET /tipos-peso -> Promise<TipoPeso[]>
};

```

## 6. Regras de Negócio e Fluxos por Perfil

* **Público / Auth:** regras unificadas de e-mail, senha (10–14 caracteres, maiúscula, minúscula e especial), telefone e documentos prontas em `commonSchemas.js`; seed contém credenciais de teste válidas para login dos 3 perfis a partir da Fase 02/03.


* **Empresa:** validação real de CNPJ/MEI (14 dígitos + dígitos verificadores), endereço obrigatório e suporte a upload de imagens no formato `{ url, publicId }` para perfil e alimentos.


* **ONG:** seed e contratos prontos sem exigência de CPF/CNPJ, compartilhando `catalogoAuxService` e `mediaService`.


* **Usuário:** validação real de CPF (11 dígitos + dígitos verificadores) e normalização definitiva do papel `'usuario'` (substituindo o `'pessoa'` do legado).



## 7. Restrições (NÃO FAZER)

* Não editar ou importar arquivos de `legacy-src/`.
* Não acoplar `seedData.js` ou `mockStorage.js` diretamente em componentes React (exceto o botão utilitário de reset no painel temporário de diagnóstico da Fase 01, via `mockStorage.resetMockDb`).
* ZERO referências, SDKs, variáveis, headers ou URLs da **Azure** ou `image2url.com`.


* Não instalar `axios` nem bibliotecas externas de máscara.


* Não implementar `AuthContext`, `router.jsx`, layouts ou telas de produto nesta fase (escopo exclusivo da Fase 02 em diante).


* Não aplicar paleta final ou estilização visual refinada em `tokens.css` (reservado para a Fase 09).



## 8. Critérios de Pronto e Validação no Antigravity

1. `npm run build` concluído sem erros nem warnings de importação/case-sensitivity.
2. Rodar `npm run dev` e validar no painel de diagnóstico em `src/App.jsx`:
* **Utilitários e Zod:** confirmar máscaras de telefone/CPF/CNPJ, rejeição de CPF/CNPJ com dígitos verificadores inválidos (ex.: `111.111.111-11`, `12.345.678/0001-00`), aceitação dos documentos válidos do seed e validação de `senhaSchema` (recusar 9 chars, 15 chars ou sem especial; aceitar senha conforme regra).
* **Seed e `mockStorage`:** confirmar no DevTools (`Application > Local Storage`) a criação da chave `mesaplus_v2_db_v1` com todas as coleções populadas, nenhuma senha dentro de `usuarios`/`empresas`/`ongs`, e funcionamento do botão de reset (`resetMockDb`).
* **`catalogoAuxService`:** confirmar listagem assíncrona de categorias e tipos de peso respeitando `VITE_MOCK_DELAY_MS`.
* **`mediaService`:** testar upload de imagem válida (`png`/`jpeg`/`webp`) exibindo preview + `{ url, publicId }` no formato `mesaplus/mock/...`, testar rejeição de arquivo inválido retornando `AppError` e testar `removeImage(publicId)`.


3. Aplicar em `docs/STATUS.md` exatamente a atualização definida na Seção 9.

## 9. Atualização do `STATUS.md`

Ao concluir o build e a validação desta fase, o Antigravity deve atualizar `docs/STATUS.md` com:

* **Fase Atual:**
* **Fase 01 — Fundação e Serviços Base** (100% concluída)
* **Pronto para iniciar:** Fase 02 (`02-auth-context-rotas-layouts.md`)




* **Marcar como concluído (`[x]`):**
* `[x] Dependências base instaladas (zod, react-hook-form, @hookform/resolvers, sonner)`
* `[x] Configuração de ambiente (src/config/env.js, .env.example) e estilos neutros base (src/styles/reset.css, tokens.css, global.css)`
* `[x] Utilitários puros (masks, validators com dígitos verificadores de CPF/CNPJ, formatters, AppError) e schemas Zod comuns (src/schemas/commonSchemas.js)`
* `[x] Seed realista (src/mocks/seedData.js) e persistência local versionada (src/services/mockStorage.js com chave mesaplus_v2_db_v1)`
* `[x] Cliente HTTP nativo (src/services/httpClient.js) e serviços base com adapters mock + HTTP (mediaService no padrão Cloudinary { url, publicId } e catalogoAuxService)`


* **Última Entrega:** Conclusão da Fase 01 com a fundação técnica do MesaPlus v2: dependências leves instaladas, `env.js`, estilos neutros e placeholders SVG locais, utilitários/validadores reais de CPF/CNPJ, `commonSchemas.js`, banco mockado versionado em `localStorage`, `httpClient.js`, `mediaService` (padrão `{ url, publicId }`) e `catalogoAuxService` validados com build verde.
* **Próximos Passos:** Iniciar a Fase 02 (`02-auth-context-rotas-layouts.md`) — implementar `authService`, `AuthContext` + `useAuth`, guardas de rota (`ProtectedRoute`, `PublicOnlyRoute`), `config/navigation.js`, layouts unificados (`PublicLayout`, `AuthLayout`, `AppLayout` com `AppNavbar` e Logout), `router.jsx` completo e primitivos básicos de UI.


* **Pendências e Alertas:**
* Manter o alerta de Design System (refinamento de `src/styles/tokens.css` previsto para a Fase 09).


* Adicionar nota: `src/App.jsx` contém painel temporário de diagnóstico da Fase 01 e será substituído pelos providers e `router.jsx` na Fase 02.