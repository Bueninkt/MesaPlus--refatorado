# Status do Projeto — MesaPlus v2

## Fase Atual
- **Fase 04 — Cadastros de Perfis** (100% concluída)
- **Pronto para iniciar:** Fase 05 — Gestão de Alimentos da Empresa (`docs/planos/05-gestao-alimentos-empresa.md`)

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

## Próximos Passos
- [ ] Iniciar a Fase 05 (`05-gestao-alimentos-empresa.md`) para implementar `alimentosService` (com recálculo dinâmico de validade vencida), `alimentoSchemas.js`, `ImageUpload`, `AlimentoForm`, `MeusAlimentosEmpresaPage`, `CadastrarAlimentoPage` e `AlimentoModal` em modo edição (`canEdit={true}`).

## Última Entrega
- Criados/aprimorados `PasswordInput` (com checklist de critérios em tempo real), `src/schemas/cadastroSchemas.js`, `HudCadastrosPage` e `CadastroPage` unificada em `src/pages/auth/`.
- Implementado `authService.register` nos adaptadores `authMock.js` e `authHttp.js` com normalização, validação real de CPF/CNPJ e garantia de unicidade por perfil (`tipo + email`) e documento (`cpf`/`cnpjMei`).
- Rotas `/cadastro` e `/cadastro/:tipo` validadas em `src/router.jsx`, pré-preenchimento pós-cadastro integrado em `LoginPage.jsx` e validação ponta a ponta concluída no navegador e via `npm run build`.

## Pendências e Alertas
- As rotas autenticadas de domínio (`/app/empresa/alimentos`, `/app/catalogo`, `/app/pedidos`, `/app/favoritos`, `/app/perfil` e `/app/sobre-nos`) seguem como placeholders para as Fases 05 a 08.
- Design System (cores, tipografia, identidade visual definitiva e higiene final de assets) permanece reservado à Fase 09.
