# Status do Projeto — MesaPlus v2

## Fase Atual
- **Fase 02 — Auth Context, Rotas, Layouts e Primitivos Base** (100% concluída)
- **Pronto para iniciar:** Fase 03 (`03-publico-login-recuperacao.md`)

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

## Próximos Passos
- [ ] Iniciar a Fase 03 (`03-publico-login-recuperacao.md`) — implementar `LandingPage` + `SobreNosContent` com âncoras funcionais, `LoginPage` com validação Zod (`authSchemas.js`) e `RecuperarSenhaPage` em 3 etapas.

## Última Entrega
- Conclusão da Fase 02 com autenticação e persistência de sessão (`mesaplus_v2_session`), `AuthContext`/`useAuth`, guardas `ProtectedRoute` e `PublicOnlyRoute`, os 3 layouts unificados com `AppNavbar` e Logout, primitivos básicos em `src/components/ui/`, `NotFoundPage` e `router.jsx` conectado ao `App.jsx` substituindo o painel de diagnóstico da Fase 01.

## Pendências e Alertas
- Design System (cores e visual) aguardando conclusão da arquitetura base e mocks (refinamento de `src/styles/tokens.css` previsto para a Fase 09).
- `LoginPage` e demais páginas em `src/pages/` (exceto `NotFoundPage`) estão em estado placeholder até suas respectivas fases (03 a 08).
