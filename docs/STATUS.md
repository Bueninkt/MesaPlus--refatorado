# Status do Projeto — MesaPlus v2

## Fase Atual
- **Fase 08 — Perfil Unificado e Sobre Nós** (100% concluída)
- **Pronto para iniciar:** Fase 09 — Design System e Responsividade (`09-design-system-responsividade.md`)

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

## Próximos Passos
- [ ] Iniciar a **Fase 09 — Design System e Responsividade** (`docs/planos/09-design-system-responsividade.md`): paleta, tipografia e tokens em `src/styles/tokens.css`, refino de `src/components/ui/`, responsividade, acessibilidade e higiene de assets.

## Última Entrega
- Implementados `perfilSchemas.js` e `perfilService` (mock + HTTP, unicidade de e-mail por perfil, sem tráfego de senha). Placeholders substituídos por `MeuPerfilPage` (blocos por role, foto via `mediaService`, `updateUser` imediato com persistência após F5, atalho para `/recuperar-senha` direto na etapa de nova senha) e `SobreNosPage`. Build verde e QA no navegador nos 3 perfis aprovado.

## Pendências e Alertas
- Design System, responsividade e higiene de assets: Fase 09. Auditoria de `adapters/http/*`, QA E2E e deploy na Vercel: Fase 10.
