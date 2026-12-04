# Plano 02 — Auth Context, Rotas, Layouts e Primitivos Base

## 1. Objetivo

Implementar a camada de autenticação e sessão (`authService`, `AuthContext` e `useAuth`), os guardas de rota por perfil (`ProtectedRoute` e `PublicOnlyRoute`), a configuração centralizada de navegação (`config/navigation.js`), os três layouts unificados (`PublicLayout`, `AuthLayout`, `AppLayout` + `AppNavbar` com logout), os primitivos básicos de UI em `src/components/ui/` e o roteador completo (`router.jsx`) integrado ao `App.jsx` com páginas placeholder e `NotFoundPage`, removendo o painel temporário de diagnóstico da Fase 01.

## 2. Pré-requisitos e Estado Esperado

* Repositório com dependências base instaladas (`react-router-dom`, `lucide-react`, `zod`, `react-hook-form`, `@hookform/resolvers`, `sonner`).


* `src/config/env.js`, `src/styles/` (`reset.css`, `tokens.css`, `global.css`), `src/utils/` (`masks.js`, `validators.js`, `formatters.js`, `errors.js`) e `src/schemas/commonSchemas.js` implementados e compilando sem erros.
* `src/mocks/seedData.js` e `src/services/mockStorage.js` (`mesaplus_v2_db_v1`) populando contas dos 3 perfis (`empresa`, `ong`, `usuario`), além de `src/services/httpClient.js`, `mediaService.js` e `catalogoAuxService.js` operacionais.



## 3. Referências no Legado (Somente Leitura)

* `legacy-src/router.jsx` — consultar as 21 rotas originais para garantir equivalência de cobertura; **corrigir:** substituir a ausência de guards e imports com case-sensitivity inconsistente pela estrutura unificada da Seção 4.2 de `ARQUITETURA.md`.


* `legacy-src/components/navbar/navbar.jsx`, `navbarHud.jsx`, `navbarRegister.jsx` — consultar âncoras (`#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios`) e ações públicas (`Entrar`, `Cadastrar-se`); **corrigir:** unificar em `PublicLayout` e `AuthLayout`.


* `legacy-src/components/navbarEmpresa/navbarEmpresa.jsx`, `navbarOng/navbarOng.jsx`, `navbarUsuario/navbarUsuario.jsx` — consultar destinos de cada perfil; **corrigir:** unificar em `AppNavbar` + `config/navigation.js`, adicionar logo, indicador do usuário/perfil e botão **Sair** (inexistente no legado).


* `legacy-src/pages/Login/Login.jsx` — consultar regras de redirecionamento por tipo e chaves antigas de `localStorage`; **corrigir:** normalizar `'pessoa'` para `'usuario'`, eliminar chaves soltas (`user`, `userType`, `email`, `id`) e centralizar em `mesaplus_v2_session` sem expor `senha`.



## 4. Arquivos a Criar ou Alterar em `src/`

* `[VERIFICAR / CRIAR] src/assets/images/logo-mesaplus.svg`, `placeholder-avatar.svg`, `placeholder-alimento.svg` — garantir os 3 SVGs locais padronizados da Seção 2 de `ARQUITETURA.md` (criar apenas os que não existirem na Fase 01).


* `[CRIAR] src/services/adapters/mock/authMock.js` — autenticação contra `mockStorage` (`usuarios`, `empresas`, `ongs`), emissão de token simulado e sanitização de `senha`.
* `[CRIAR] src/services/adapters/http/authHttp.js` — adaptador HTTP pronto para `POST /auth/login` e `POST /auth/logout` via `httpClient.js`.
* `[CRIAR] src/services/authService.js` — facade (`env.useMocks`) e gestão exclusiva da chave `mesaplus_v2_session` no `localStorage`.


* `[ALTERAR] src/services/httpClient.js` — ler `token` de `mesaplus_v2_session` para o header `Authorization: Bearer` e disparar evento global `mesaplus:unauthorized` em respostas `401`.


* `[CRIAR] src/contexts/AuthContext.jsx` — provedor de sessão global (`user`, `token`, `role`, `isAuthenticated`, `login`, `logout`, `updateUser`) com escuta de `storage` e `mesaplus:unauthorized`.


* `[CRIAR] src/hooks/useAuth.js` — hook de consumo seguro do `AuthContext` com erro explícito fora do provider.


* `[CRIAR] src/config/navigation.js` — `PUBLIC_NAV_LINKS`, `NAV_ITEMS_BY_ROLE`, `ROLE_LABELS` e `DEFAULT_ROUTE_BY_ROLE` conforme Seções 4.1 e 4.3 de `ARQUITETURA.md`.


* `[CRIAR] src/components/navigation/AppNavbar.jsx` e `AppNavbar.module.css` — barra autenticada dinâmica orientada a `role` com link da marca, `NavLink`s ativos e botão **Sair**.


* `[CRIAR] src/components/navigation/ProtectedRoute.jsx` — guarda de autenticação e validação de `allowedRoles`.


* `[CRIAR] src/components/navigation/PublicOnlyRoute.jsx` — redireciona usuário já autenticado para sua rota padrão.


* `[CRIAR] src/layouts/PublicLayout/PublicLayout.jsx` e `PublicLayout.module.css` — navbar institucional + `<Outlet/>` + footer simples.


* `[CRIAR] src/layouts/AuthLayout/AuthLayout.jsx` e `AuthLayout.module.css` — header limpo com logo `Mesa+` e ação contextual + `<Outlet/>`.


* `[CRIAR] src/layouts/AppLayout/AppLayout.jsx` e `AppLayout.module.css` — shell autenticado com `<AppNavbar/>` + `<main><Outlet/></main>`.


* `[CRIAR] src/components/ui/Button/Button.jsx` (+ `.module.css`) — variantes (`primary`, `secondary`, `outline`, `danger`, `ghost`), tamanhos (`sm`, `md`, `lg`) e estado `isLoading`.


* `[CRIAR] src/components/ui/Input/Input.jsx` (+ `.module.css`) — compatível com `forwardRef` (`react-hook-form`), `label`, `error`, `helperText` e atributos ARIA.


* `[CRIAR] src/components/ui/Select/Select.jsx` (+ `.module.css`) — `forwardRef`, `label`, `options`, `placeholder` e `error`.


* `[CRIAR] src/components/ui/Textarea/Textarea.jsx` (+ `.module.css`) — `forwardRef`, `label`, `rows` e `error`.


* `[CRIAR] src/components/ui/Card/Card.jsx` (+ `.module.css`) — container semântico com `title`, `subtitle`, `footer` opcionais.


* `[CRIAR] src/components/ui/Spinner/Spinner.jsx` (+ `.module.css`) — indicador de carregamento acessível (`role="status"`).
* `[CRIAR] src/components/ui/index.js` — barrel export dos 6 primitivos.
* `[CRIAR] src/pages/public/NotFoundPage/NotFoundPage.jsx` (+ `.module.css`) — página 404 definitiva com retorno para `/` ou rota padrão do perfil autenticado.


* `[CRIAR] Páginas placeholder mínimas nos caminhos definitivos da Seção 2 de ARQUITETURA.md` — `public/LandingPage/LandingPage.jsx`, `auth/LoginPage/LoginPage.jsx`, `auth/HudCadastrosPage/HudCadastrosPage.jsx`, `auth/CadastroPage/CadastroPage.jsx`, `auth/RecuperarSenhaPage/RecuperarSenhaPage.jsx`, `app/SobreNosPage/SobreNosPage.jsx`, `app/MeuPerfilPage/MeuPerfilPage.jsx`, `app/CatalogoPage/CatalogoPage.jsx`, `app/MeusPedidosPage/MeusPedidosPage.jsx`, `app/FavoritosPage/FavoritosPage.jsx`, `app/CadastrarAlimentoPage/CadastrarAlimentoPage.jsx`.


* `[CRIAR] src/router.jsx` — árvore completa de rotas da Seção 4.2 de `ARQUITETURA.md` usando `createBrowserRouter`.


* `[ALTERAR] src/App.jsx` — remover painel temporário da Fase 01 e compor `<AuthProvider>`, `<RouterProvider router="{router}"/>` e `<Toaster position="top-right" richColors/>` (`sonner`).



## 5. Contratos de Dados e Serviços (`src/services/`)

Seguir os contratos `Usuario`, `Empresa`, `Ong`, `AuthSession` e `AppErrorShape` das Seções 5.1 a 5.4 e 5.9 de `ARQUITETURA.md`.

* **Chave única de sessão:** `mesaplus_v2_session` no `localStorage`, armazenando JSON `{ token: string, user: Usuario | Empresa | Ong }` (nunca incluir `senha`).


* **Mapa de coleções no `mockStorage` por `tipo`:** `'usuario' -> db.usuarios`, `'empresa' -> db.empresas`, `'ong' -> db.ongs`.
* **Normalização defensiva:** caso algum input externo passe `'pessoa'`, rejeitar ou mapear internamente apenas via contrato v2 (`'usuario' | 'empresa' | 'ong'`).



```js
// src/services/authService.js
export const SESSION_STORAGE_KEY = 'mesaplus_v2_session';

export const authService = {
  /** @param {{ email: string, senha: string, tipo: 'usuario' | 'empresa' | 'ong' }} credentials
   *  @returns {Promise<AuthSession>} */
  login(credentials),        // HTTP: POST /auth/login -> salva em mesaplus_v2_session
  logout(),                  // HTTP: POST /auth/logout (best-effort) + remove mesaplus_v2_session
  getSession(),              // Síncrono: lê e valida mesaplus_v2_session; limpa se corrompido
  updateSessionUser(user),   // Síncrono: atualiza session.user removendo campo `senha` se presente
};

```

* **Regras do `authMock.login`:**
* Envolver com `withDelay` do `mockStorage.js`.


* Comparar `email` em `trim().toLowerCase()` na coleção correspondente a `tipo` e validar `senha` exata.
* Em caso de credenciais inválidas, lançar `AppError({ code: 'UNAUTHORIZED', status: 401, message: 'E-mail, senha ou tipo de conta incorretos.' })`.


* Retornar `{ token: 'mock-jwt-' + tipo + '-' + record.id + '-' + Date.now(), user: userWithoutSenha }` (usando destructuring `const { senha: _ignored, ...safeUser } = record`).


* **API do `AuthContext` / `useAuth()`:**
* Estado/valores expostos: `{ user, token, role, isAuthenticated, login, logout, updateUser }`, onde `role = user?.tipo ?? null` e `isAuthenticated = Boolean(token && user)`.


* `login(credentials)` persiste sessão e atualiza estado em memória; `logout()` limpa storage e estado; `updateUser(nextUser)` sanitiza `senha`, atualiza estado e sincroniza `mesaplus_v2_session`.


* **Mapa de rotas no `src/router.jsx`:** implementar exatamente as 11 rotas + fallback `*` da Seção 4.2 de `ARQUITETURA.md`:


* `PublicLayout`: `/`, `*` (`NotFoundPage`).
* `AuthLayout` + `PublicOnlyRoute`: `/login`, `/cadastro`, `/cadastro/:tipo`.
* `AuthLayout` (sem `PublicOnlyRoute`): `/recuperar-senha`.
* `ProtectedRoute` + `AppLayout`:
* `allowedRoles={['empresa', 'ong', 'usuario']}`: `/app/sobre-nos`, `/app/perfil`.
* `allowedRoles={['ong', 'usuario']}`: `/app/catalogo`, `/app/pedidos`, `/app/favoritos`.
* `allowedRoles={['empresa']}`: `/app/empresa/alimentos/novo`.





## 6. Regras de Negócio e Fluxos por Perfil

* **Público / Auth:**
* Usuário não autenticado que tentar acessar qualquer `/app/*` é redirecionado pelo `ProtectedRoute` para `/login` preservando `state={{ from: location }}`.
* Usuário já autenticado que acessar `/login`, `/cadastro` ou `/cadastro/:tipo` é redirecionado pelo `PublicOnlyRoute` para `DEFAULT_ROUTE_BY_ROLE[role]`.


* `/recuperar-senha` permanece acessível tanto para visitantes quanto para usuários logados (fluxo híbrido vindo de Meu Perfil).


* Para permitir validação funcional na Fase 02 sem violar o isolamento de mocks, a `LoginPage` placeholder deve renderizar um formulário enxuto (e-mail, senha, select de tipo) usando os primitivos `Card`, `Input`, `Select` e `Button`, chamando `useAuth().login()` e redirecionando para `DEFAULT_ROUTE_BY_ROLE[session.user.tipo]` (substituído pelo formulário Zod completo na Fase 03).


* **Empresa:**
* `DEFAULT_ROUTE_BY_ROLE.empresa = '/app/sobre-nos'`.


* `AppNavbar` exibe: `Sobre Nós` (`/app/sobre-nos`), `Cadastrar Alimento` (`/app/empresa/alimentos/novo`), `Meu Perfil` (`/app/perfil`) e botão `Sair`.


* Tentativa de acessar `/app/catalogo`, `/app/pedidos` ou `/app/favoritos` redireciona para `/app/sobre-nos`.




* **ONG:**
* `DEFAULT_ROUTE_BY_ROLE.ong = '/app/catalogo'`.


* `AppNavbar` exibe: `Catálogo` (`/app/catalogo`), `Meus Pedidos` (`/app/pedidos`), `Favoritos` (`/app/favoritos`), `Sobre Nós` (`/app/sobre-nos`), `Meu Perfil` (`/app/perfil`) e botão `Sair`.


* Tentativa de acessar `/app/empresa/alimentos/novo` redireciona para `/app/catalogo`.




* **Usuário:**
* `DEFAULT_ROUTE_BY_ROLE.usuario = '/app/catalogo'`.


* Compartilha exatamente os mesmos itens de navegação e restrições de rota do perfil `ong`.




* **Logout (todos os perfis):**
* Clicar em **Sair** na `AppNavbar` executa `logout()`, exibe `toast.success('Sessão encerrada com sucesso.')` e redireciona para `/login` com `{ replace: true }`.



## 7. Restrições (NÃO FAZER)

* Não editar ou importar arquivos de `legacy-src/`.
* Não importar `src/mocks/seedData.js` nem chamar `mockStorage` diretamente em componentes React ou páginas (nem mesmo na `LoginPage` placeholder).
* Não incluir qualquer referência, URL ou padrão da Azure ou de `image2url.com`.


* Não antecipar telas completas das Fases 03 a 08 (formulários Zod de cadastro/recuperação, CRUD de alimentos, catálogo com filtros, etc.); manter as páginas como placeholders enxutos.
* Não aplicar paleta final de marca, fontes customizadas ou refinamento visual avançado (reservados à Fase 09); usar apenas CSS Modules estruturais limpos apoiados nas variáveis neutras de `src/styles/tokens.css`.


* Nunca gravar `senha` em `mesaplus_v2_session` nem no estado do `AuthContext`.



## 8. Critérios de Pronto e Validação no Antigravity

1. `npm run build` concluído sem erros nem warnings de import/case-sensitivity.
2. Rodar `npm run dev` e validar no navegador:
* Acesso anônimo a `/` (`PublicLayout`), `/login`, `/cadastro`, `/cadastro/usuario`, `/recuperar-senha` (`AuthLayout`) e `/rota-inexistente` (`NotFoundPage`).
* Acesso anônimo a `/app/catalogo` e `/app/empresa/alimentos/novo` redireciona imediatamente para `/login`.
* Login na `LoginPage` placeholder com uma conta seed de `empresa` direciona para `/app/sobre-nos`, exibe os 3 links de empresa + `Sair` na `AppNavbar`, bloqueia `/app/catalogo` (redireciona para `/app/sobre-nos`) e bloqueia `/login` via `PublicOnlyRoute`.
* Inspecionar `localStorage.getItem('mesaplus_v2_session')` e confirmar existência de `token` e `user` **sem** o campo `senha`, e persistência da sessão após `F5`.
* Clicar em **Sair**, confirmar remoção de `mesaplus_v2_session`, exibição do toast do `sonner` e redirecionamento para `/login`.
* Repetir o teste com uma conta seed de `ong` e uma de `usuario`, confirmando destino `/app/catalogo`, os 5 links de beneficiário na `AppNavbar`, bloqueio de `/app/empresa/alimentos/novo` e acesso liberado a `/recuperar-senha`.


3. Aplicar em `docs/STATUS.md` exatamente a atualização definida na Seção 9.

## 9. Atualização do `STATUS.md`

Ao concluir o build e a validação desta fase, o Antigravity deve atualizar `docs/STATUS.md` com:

* **Fase Atual:**
* **Fase 02 — Auth Context, Rotas, Layouts e Primitivos Base** (100% concluída)
* **Pronto para iniciar:** Fase 03 (`03-publico-login-recuperacao.md`)


* **Marcar como concluído (`[x]`):**
* `authService` (`authMock.js` + `authHttp.js`) com sessão isolada em `mesaplus_v2_session` (sem retorno de `senha`) e integração Bearer/401 no `httpClient.js`
* `AuthContext` e hook `useAuth` (`user`, `token`, `role`, `isAuthenticated`, `login`, `logout`, `updateUser`)
* Navegação centralizada (`src/config/navigation.js`), `AppNavbar` dinâmica com Logout e guardas de rota (`ProtectedRoute` com `allowedRoles` e `PublicOnlyRoute`)
* Layouts unificados (`PublicLayout`, `AuthLayout`, `AppLayout`) com CSS Modules estruturais neutros
* Primitivos base de UI em `src/components/ui/` (`Button`, `Input`, `Select`, `Textarea`, `Card`, `Spinner`) e assets SVG locais validados em `src/assets/images/`
* `src/router.jsx` completo com todas as rotas unificadas, páginas placeholder mínimas, `NotFoundPage` e `src/App.jsx` configurado com `AuthProvider` e `Toaster` (`sonner`)


* **Última Entrega:** Conclusão da Fase 02 com autenticação e persistência de sessão (`mesaplus_v2_session`), `AuthContext`/`useAuth`, guardas `ProtectedRoute` e `PublicOnlyRoute`, os 3 layouts unificados com `AppNavbar` e Logout, primitivos básicos em `src/components/ui/`, `NotFoundPage` e `router.jsx` conectado ao `App.jsx` substituindo o painel de diagnóstico da Fase 01.
* **Próximos Passos:** Iniciar a Fase 03 (`03-publico-login-recuperacao.md`) — implementar `LandingPage` + `SobreNosContent` com âncoras funcionais, `LoginPage` com validação Zod (`authSchemas.js`) e `RecuperarSenhaPage` em 3 etapas.
* **Pendências e Alertas:**
* Remover o alerta sobre o painel temporário de diagnóstico em `src/App.jsx` (resolvido).
* Manter o alerta de que o refinamento visual de `src/styles/tokens.css` e do Design System permanece previsto para a Fase 09.
* Adicionar alerta de que `LoginPage` e demais páginas em `src/pages/` (exceto `NotFoundPage`) estão em estado placeholder até suas respectivas fases (03 a 08).