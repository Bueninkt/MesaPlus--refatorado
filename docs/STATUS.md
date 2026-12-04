# Status do Projeto — MesaPlus v2

## Fase Atual
- **Fase 01 — Fundação e Serviços Base** (100% concluída)
- **Pronto para iniciar:** Fase 02 (`02-auth-context-rotas-layouts.md`)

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

## Próximos Passos
- [ ] Iniciar a Fase 02 (`02-auth-context-rotas-layouts.md`) — implementar `authService`, `AuthContext` + `useAuth`, guardas de rota (`ProtectedRoute`, `PublicOnlyRoute`), `config/navigation.js`, layouts unificados (`PublicLayout`, `AuthLayout`, `AppLayout` com `AppNavbar` e Logout), `router.jsx` completo e primitivos básicos de UI.

## Última Entrega
- Conclusão da Fase 01 com a fundação técnica do MesaPlus v2: dependências leves instaladas, `env.js`, estilos neutros e placeholders SVG locais, utilitários/validadores reais de CPF/CNPJ, `commonSchemas.js`, banco mockado versionado em `localStorage`, `httpClient.js`, `mediaService` (padrão `{ url, publicId }`) e `catalogoAuxService` validados com build verde.

## Pendências e Alertas
- Design System (cores e visual) aguardando conclusão da arquitetura base e mocks (refinamento de `src/styles/tokens.css` previsto para a Fase 09).
- `src/App.jsx` contém painel temporário de diagnóstico da Fase 01 e será substituído pelos providers e `router.jsx` na Fase 02.
