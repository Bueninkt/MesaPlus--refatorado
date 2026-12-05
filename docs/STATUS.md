# Status do Projeto — MesaPlus v2

## Fase Atual
- **Fase 03 — Público, Login e Recuperação de Senha** (100% concluída)
- **Pronto para iniciar:** Fase 04 (`04-cadastros-perfis.md`)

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

## Próximos Passos
- [ ] Iniciar a Fase 04 (`04-cadastros-perfis.md`) — implementar `HudCadastrosPage`, `CadastroPage` unificada (`/cadastro/:tipo` para `usuario`, `empresa`, `ong`), `cadastroSchemas.js` com máscaras e validação de dígitos verificadores de CPF/CNPJ, e persistência de novos cadastros no `mockStorage`.

## Última Entrega
- Conclusão da Fase 03 com a implementação da `LandingPage` + `SobreNosContent`, `authSchemas.js`, extensão de recuperação de senha no `authService` (`authMock.js` e `authHttp.js`), `LoginPage` completa com validação Zod e redirecionamento por perfil, e `RecuperarSenhaPage` em 3 etapas com suporte híbrido para usuários autenticados.

## Pendências e Alertas
- Design System (cores e visual) aguardando conclusão da arquitetura base e mocks (refinamento de `src/styles/tokens.css` previsto para a Fase 09).
- As páginas das Fases 04 a 08 (`HudCadastrosPage`, `CadastroPage` e páginas em `src/pages/app/`) seguem em estado placeholder até suas respectivas fases.
