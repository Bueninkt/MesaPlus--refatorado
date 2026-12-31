# Status do Projeto — MesaPlus v2

## Fase Atual
- **Fase 10 — QA, Preparação para API e Deploy na Vercel (100% concluída)** — **Front-end MesaPlus v2 finalizado e pronto para deploy na Vercel e integração com Render + TiDB Cloud (MySQL) + Cloudinary**

## Concluído
- [x] Projeto criado fora do OneDrive (`C:\projetos\mesaplus-v2`) com React + Vite + React Router + Lucide
- [x] Configurados `vercel.json`, `.env.example`, `.gitignore` e `.agent/rules/mesaplus.md`
- [x] Código legado isolado em `legacy-src/`
- [x] `docs/MESAPLUS_SPEC.md` extraído a partir de `legacy-src/` (rotas, autenticação/recuperação, cadastros, navbars, entidades, regras de negócio, serviços externos, comparação ONG vs. Usuário e pendências)
- [x] `docs/ARQUITETURA.md` criado (princípios arquiteturais e árvore de pastas do novo `src/`)
- [x] Dependências base instaladas (`zod`, `react-hook-form`, `@hookform/resolvers`, `sonner`)
- [x] Configuração de ambiente (`src/config/env.js`, `.env.example`) e estilos neutros base (`src/styles/reset.css`, `tokens.css`, `global.css`)
- [x] Utilitários puros (`masks`, `validators` com dígitos verificadores de CPF/CNPJ, `formatters`, `AppError`) e schemas Zod comuns (`src/schemas/commonSchemas.js`)
- [x] Seed realista (`src/mocks/seedData.js`) e persistência local versionada (`src/services/mockStorage.js` com chave `mesaplus_v2_db_v1`)
- [x] Cliente HTTP nativo (`src/services/httpClient.js`) e serviços base com adapters mock + HTTP (`mediaService` no padrão Cloudinary `{ url, publicId }` e `catalogoAuxService`)
- [x] `authService` (`authMock.js` + `authHttp.js`) com sessão isolada em `mesaplus_v2_session` (sem retorno de `senha`) e integração Bearer/401 no `httpClient.js`
- [x] `AuthContext` e hook `useAuth` (`user`, `token`, `role`, `isAuthenticated`, `login`, `logout`, `updateUser`)
- [x] Navegação centralizada (`src/config/navigation.js`), `AppNavbar` dinâmica com Logout e guardas de rota (`ProtectedRoute` com `allowedRoles` e `PublicOnlyRoute`)
- [x] Layouts unificados (`PublicLayout`, `AuthLayout`, `AppLayout`) com CSS Modules estruturais neutros
- [x] Primitivos base de UI em `src/components/ui/` (`Button`, `Input`, `Select`, `Textarea`, `Card`, `Spinner`) e assets SVG locais validados em `src/assets/images/`
- [x] `src/router.jsx` completo com todas as rotas unificadas, páginas placeholder mínimas, `NotFoundPage` e `src/App.jsx` configurado com `AuthProvider` e `Toaster` (`sonner`)
- [x] `src/components/institutional/SobreNosContent.jsx` e `LandingPage` completos com âncoras funcionais (`#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios`) e CTAs para `/login` e `/cadastro`
- [x] `src/schemas/authSchemas.js` unificando validações de login, código de recuperação e critérios de senha (10–14 caracteres, maiúscula, minúscula e caractere especial)
- [x] Métodos de recuperação de senha (`requestPasswordReset`, `verifyResetCode`, `resetPassword`) integrados em `authService` (`authMock.js` + `authHttp.js`) com persistência no `mockStorage`
- [x] `LoginPage` com React Hook Form + Zod, toasts `sonner` e redirecionamento automático por perfil (`empresa`, `ong`, `usuario`)
- [x] `RecuperarSenhaPage` unificada em 3 etapas com suporte a entrada autenticada direta na etapa de nova senha
- [x] Revisão `v1.1` do `docs/ARQUITETURA.md` e sincronização base pré-Fase 04: rota `/app/empresa/alimentos` (`MeusAlimentosEmpresaPage` placeholder) como home pós-login da empresa, `nomeSchema` sem trava de inicial maiúscula, `DELETE /uploads/imagem?publicId=...` em `mediaHttp.js`, compressão obrigatória (`600px` / `0.65`) em `mediaMock.js` e status de `Pedido` simplificados para `'reservado' | 'cancelado'` em `seedData.js` e `formatters.js`
- [x] Componente reutilizável `PasswordInput` com toggle de visibilidade e feedback de critérios em tempo real
- [x] Schemas de cadastro em `src/schemas/cadastroSchemas.js` reutilizando `commonSchemas` (`nomeSchema`, `senhaSchema`, CPF/CNPJ com dígitos verificadores) e `getPasswordCriteria`
- [x] Método `register(tipo, payload)` em `authService`, `authMock` (com unicidade por `tipo + email`, `cpf` e `cnpjMei`, `AppError 409` e `fieldErrors`) e `authHttp`
- [x] `HudCadastrosPage` (`/cadastro`) e `CadastroPage` unificada (`/cadastro/:tipo` para `usuario`, `empresa` e `ong`) conectadas ao `router.jsx`
- [x] Validação ponta a ponta dos três cadastros, checagem de conflitos e login imediato das contas criadas
- [x] Primitivos de UI (`Modal`, `Badge`, `Pagination`, `EmptyState`, `ImageUpload` integrado ao `mediaService` e `Textarea`)
- [x] Hook `usePagination` e schemas `src/schemas/alimentoSchemas.js`
- [x] Camada `alimentosService` (`alimentosMock` com recálculo dinâmico `dataValidade < hoje -> 'vencido'` + `alimentosHttp`)
- [x] Componentes de domínio `AlimentoForm`, `AlimentoCard` e `AlimentoModal` (edição inline via `canEdit` sem reload)
- [x] Páginas `MeusAlimentosEmpresaPage` (`/app/empresa/alimentos`) e `CadastrarAlimentoPage` (`/app/empresa/alimentos/novo`) conectadas ao `router.jsx`
- [x] `useDebounce` em `src/hooks/useDebounce.js`
- [x] `empresasService` (`empresasMock` + `empresasHttp`)
- [x] `FiltrosCatalogo` combináveis com operador `AND` (`categoriaId`, `empresaId`, `dataValidadeAte` e `busca`)
- [x] `CarrosselEmpresas`, `EmpresaCard` e `EmpresaModal` (com paginação interna de alimentos e painel lateral `AlimentoModal` inline)
- [x] `CatalogoPage` (`/app/catalogo`) unificada para `ong` e `usuario` com `apenasDisponiveis: true` por padrão
- [x] Pontos de extensão desacoplados para reserva (`AlimentoModal`) e favoritos (`EmpresaModal`) preparados para a Fase 07
- [x] `pedidosService` (mock + http) com decremento/esgotamento atômico na criação (`'reservado'`) e estorno/reabertura condicional no cancelamento (`'cancelado'`)
- [x] `favoritosService` (mock + http) com prevenção de duplicidade (`ALREADY_FAVORITED`) e isolamento por conta
- [x] Integração de reserva no `AlimentoModal` e ação de favoritar/desfavoritar no `EmpresaModal`
- [x] Páginas unificadas `MeusPedidosPage` (`/app/pedidos`) e `FavoritosPage` (`/app/favoritos`) para `ong` e `usuario`
- [x] `src/schemas/perfilSchemas.js` (validação cadastral por role reutilizando `commonSchemas.js`, sem senha e sem travas legadas)
- [x] `src/services/perfilService.js`, `src/services/adapters/mock/perfilMock.js` e `src/services/adapters/http/perfilHttp.js` (unicidade de e-mail por perfil e tráfego sem senha)
- [x] `src/pages/app/MeuPerfilPage/` (perfil unificado para `usuario`, `empresa` e `ong`, `ImageUpload`/`mediaService`, sincronização via `AuthContext.updateUser` e atalho para `/recuperar-senha`)
- [x] `src/pages/app/SobreNosPage/` (página autenticada reutilizando `SobreNosContent`)
- [x] Integração final de `/app/perfil` e `/app/sobre-nos` em `src/router.jsx`; avatar da sessão exibido na `AppNavbar`
- [x] `src/styles/tokens.css`, `reset.css` e `global.css` implementados com a estética Bevel Light + Esmeralda MesaPlus (100% CSS Modules, sem Tailwind) e `WebGLBackground` interativo com o cursor
- [x] Marca oficial `src/assets/images/logomesaplus-light.svg` aplicada em todos os layouts e no palco da Hero, com higiene de assets residuais concluída
- [x] Primitivos UI (`src/components/ui/`), `Carousel`, `SafeImage` (fallback SVG local) e toasts (`sonner`) refinados com acessibilidade WCAG AA
- [x] Landing Page completa (9 seções + `HeroDeviceStage` interativo + marquee + accordion) e `SobreNosContent` (`public` e `app`) estilizados
- [x] Layouts (`PublicLayout`, `AuthLayout`, `AppLayout`/`AppNavbar`), telas de autenticação (split-card Bevel com ilustração 3D e padronização de rótulos para `Cidadão`) e todas as páginas autenticadas dos 3 perfis responsivas (`375px` a `1440px`) e sem regressão funcional
- [x] Auditoria completa de `src/services/httpClient.js` (timeout tolerante a *cold start* do Render, tratamento `FormData`/`204`/`401`/`TIMEOUT`/`NETWORK_ERROR`) e paridade dos 8 adaptadores em `src/services/adapters/http/*`
- [x] Auditoria estática de imports *case-sensitive* (Linux/Vercel), limpeza de logs/código morto e revisão de `package.json`, `.env.example`, `vercel.json`, `vite.config.js` e `eslint.config.js`
- [x] QA E2E validado nos 3 perfis (`empresa`, `ong`, `usuario`), fluxos públicos/auth e responsividade sem erros de console ou build
- [x] Documentação de handoff `docs/CONTRATO_API.md` (endpoints, DDL MySQL/TiDB Cloud, transações de estoque, CORS e upload Cloudinary via back-end) e guia `docs/DEPLOY_VERCEL.md` (deploy inicial + virada `VITE_USE_MOCKS=false`)
- [x] Deploy inicial em produção na Vercel concluído (`https://mesaplus-refatorado.vercel.app`, projeto `mesaplus-refatorado`, modo mock com `VITE_USE_MOCKS=true`)

## Próximos Passos
- [ ] Desenvolver o back-end Node.js (Render) + MySQL (TiDB Cloud) + Cloudinary a partir de `docs/CONTRATO_API.md` e executar a virada `VITE_USE_MOCKS=false` na Vercel seguindo `docs/DEPLOY_VERCEL.md`.

## Última Entrega
- Deploy em produção na Vercel (`https://mesaplus-refatorado.vercel.app`, deployment `dpl_8hjmmAJBf6258JBgWUGJjPddGvTf`, status `READY`) vinculado ao repositório `Bueninkt/MesaPlus--refatorado` (`main`), com variáveis do modo mock configuradas e rewrite SPA + headers de segurança validados (`200 OK` em `/` e `/cadastro/empresa`).
- Fechamento técnico da v2 do front-end com endurecimento de `src/services/httpClient.js` (suporte a *cold start* do Render via `VITE_API_TIMEOUT_MS=60000`), paridade auditada em todos os `adapters/http/*`, checagem *case-sensitive* e limpeza de ESLint (0 erros / 0 warnings), code splitting no Vite 8 (build sem avisos de chunk), validação de `vercel.json`/`.env.example`, QA E2E aprovado nos 3 perfis (`npm run preview`) e geração de `docs/CONTRATO_API.md` e `docs/DEPLOY_VERCEL.md`.

## Pendências e Alertas
- Lembrete operacional: ao virar para produção real (`VITE_USE_MOCKS=false`), garantir seed inicial das tabelas `tbl_categorias` e `tbl_tipos_peso` no TiDB Cloud e CORS liberado para o domínio final da Vercel no Render.
- Caso o navegador de teste possua estado antigo em `mesaplus_v2_db_v1`, acionar `resetMockDb()` para carregar as novas URLs de mídia e datas de validade do `seedData.js`.
