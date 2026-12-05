# Plano 03 — Público, Login e Recuperação de Senha

## 1. Objetivo

Implementar integralmente a experiência pública institucional (`LandingPage` e `SobreNosContent` com navegação por âncoras), o fluxo de autenticação (`LoginPage` com React Hook Form, Zod, toasts `sonner` e redirecionamento por perfil) e o fluxo unificado de recuperação e alteração de senha em 3 etapas (`RecuperarSenhaPage`), integrando os métodos de recuperação no `authService` (`authMock.js` e `authHttp.js`) sem acoplar regras de negócio ou mocks aos componentes.

## 2. Pré-requisitos e Estado Esperado

* Fundação da Fase 01 concluída: `src/config/env.js`, `src/styles/` (`reset.css`, `tokens.css`, `global.css`), `src/utils/errors.js` (`AppError`), `src/schemas/commonSchemas.js`, `src/mocks/seedData.js`, `src/services/mockStorage.js` (`mesaplus_v2_db_v1`) e `src/services/httpClient.js`.
* Infraestrutura da Fase 02 concluída: `authService` (`authMock.js` + `authHttp.js`) com sessão em `mesaplus_v2_session`, `AuthContext`/`useAuth`, `src/config/navigation.js`, guardas `ProtectedRoute` e `PublicOnlyRoute`, layouts `PublicLayout`, `AuthLayout`, `AppLayout`, primitivos `src/components/ui/` (`Button`, `Input`, `Select`, `Textarea`, `Card`, `Spinner`), `src/router.jsx` e `Toaster` (`sonner`) configurado em `src/App.jsx`.

## 3. Referências no Legado (Somente Leitura)

* `legacy-src/pages/Lading/Landing.jsx` e `legacy-src/components/mainInicial/mainInicial.jsx` — consultar textos e seções institucionais (`#sobre-nos`, `#problema`, `#proximos-passos` com menção estática de IA/IoT, `#beneficios`); corrigir typo `Lading`, remover estilos legados acoplados e usar ícones `lucide-react` / assets locais.


* `legacy-src/pages/Login/Login.jsx` — consultar campos (`email`, `senha`, `tipo`), toggle de visibilidade de senha e links auxiliares; corrigir normalização de `'pessoa'` para `'usuario'`, substituir `validateField` manual por Zod, eliminar `setTimeout(..., 2470)` e chaves soltas no `localStorage`, e ajustar destino pós-login conforme `ARQUITETURA.md` Seção 4.3.


* `legacy-src/pages/RecuperarSenhaParteEmail/RecuperarSenhaParteEmail.jsx`, `legacy-src/pages/RecuperarSenhaParteCodigo/RecuperarSenhaParteCodigo.jsx` e `legacy-src/pages/RecuperarNovaSenha/RecuperarNovaSenha.jsx` — consultar as 3 etapas, o checklist em tempo real da nova senha e o acesso híbrido vindo das telas de perfil; corrigir unificando em uma única rota `/recuperar-senha`, padronizando a regex de caractere especial com o schema de login/cadastro e eliminando dependência das chaves `email`, `id` e `userType` soltas no `localStorage`.



## 4. Arquivos a Criar ou Alterar em `src/`

* `[CRIAR] src/schemas/authSchemas.js` — schemas Zod (`userRoleSchema`, `loginSchema`, `recuperarEmailSchema`, `recuperarCodigoSchema`, `novaSenhaSchema`) e helper `getPasswordCriteria(password, confirmPassword)`.
* `[ALTERAR] src/services/adapters/mock/authMock.js` — implementar `requestPasswordReset`, `verifyResetCode` e `resetPassword` com persistência da nova senha em `mockStorage`.
* `[ALTERAR] src/services/adapters/http/authHttp.js` — implementar os stubs/chamadas HTTP correspondentes aos 3 métodos de recuperação via `httpClient`.
* `[ALTERAR] src/services/authService.js` — expor `requestPasswordReset`, `verifyResetCode` e `resetPassword` na facade.
* `[CRIAR] src/components/institutional/SobreNosContent.jsx` — bloco institucional reutilizável (Landing e futura `SobreNosPage`) com as 4 seções ancoradas.
* `[CRIAR] src/components/institutional/SobreNosContent.module.css` — layout estrutural neutro para as seções institucionais.
* `[ALTERAR] src/pages/public/LandingPage/LandingPage.jsx` — substituir placeholder pela Landing completa (Hero com CTAs para `/cadastro` e `/login`, `<SobreNosContent/>`, banner CTA final e rolagem suave por `location.hash`).
* `[CRIAR] src/pages/public/LandingPage/LandingPage.module.css` — espaçamento e estrutura neutra da Landing.
* `[ALTERAR] src/pages/auth/LoginPage/LoginPage.jsx` — substituir placeholder pelo formulário com React Hook Form + `zodResolver(loginSchema)`, toggle de senha, toasts `sonner` e redirecionamento por perfil.
* `[CRIAR] src/pages/auth/LoginPage/LoginPage.module.css` — layout estrutural neutro do card de login.
* `[ALTERAR] src/pages/auth/RecuperarSenhaPage/RecuperarSenhaPage.jsx` — substituir placeholder pelo wizard de 3 etapas com suporte a entrada autenticada direta na Etapa 3.
* `[CRIAR] src/pages/auth/RecuperarSenhaPage/RecuperarSenhaPage.module.css` — layout estrutural neutro das etapas e do checklist de critérios de senha.
* `[ALTERAR] src/config/navigation.js` — confirmar/exportar `DEFAULT_ROUTE_BY_ROLE` (`empresa: '/app/sobre-nos'`, `ong: '/app/catalogo'`, `usuario: '/app/catalogo'`) caso ainda não esteja exportado.


* `[ALTERAR] src/router.jsx` — garantir que `/recuperar-senha` use `AuthLayout` **sem** `PublicOnlyRoute` (rota híbrida para acesso público e autenticado) e que os imports apontem para os componentes implementados.



## 5. Contratos de Dados e Serviços (`src/services/`)

Seguir os contratos `Usuario`, `Empresa`, `Ong`, `AuthSession` e `AppErrorShape` da Seção 5 e o padrão Facade + Adapter da Seção 6 de `ARQUITETURA.md`.

### 5.1 Validação Unificada (`src/schemas/authSchemas.js`)

Reutilizar os validadores base de e-mail e senha de `src/schemas/commonSchemas.js`. Garantir que a regra de senha unificada em todo o sistema exija:

* Comprimento entre **10 e 14 caracteres** (mensagem explícita informando mínimo 10 e máximo 14).
* Ao menos 1 letra maiúscula (`/[A-Z]/`), 1 letra minúscula (`/[a-z]/`) e 1 caractere especial (`/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/`).
* Código de recuperação: exatamente 6 dígitos numéricos (`/^\d{6}$/`).

```js
export const userRoleSchema;       // z.enum(['usuario', 'empresa', 'ong'])
export const loginSchema;          // { email, senha, tipo }
export const recuperarEmailSchema; // { email, tipo }
export const recuperarCodigoSchema;// { codigo }
export const novaSenhaSchema;      // { novaSenha, confirmarSenha } + refine de igualdade
export function getPasswordCriteria(password, confirmPassword);
// retorna { length, uppercase, lowercase, specialChar, match }

```

### 5.2 Novos Métodos do `authService` (`authMock.js` + `authHttp.js`)

```js
// Facade: src/services/authService.js
requestPasswordReset({ email, tipo })
// HTTP: POST /auth/recuperar-senha/enviar-codigo
// Retorno: { sent: true, expiresInMinutes: 15, mockCode?: string }

verifyResetCode({ email, tipo, codigo })
// HTTP: POST /auth/recuperar-senha/validar-codigo
// Retorno: { verified: true, resetToken: string }

resetPassword({ email, tipo, novaSenha, resetToken, userId })
// HTTP: PUT /auth/recuperar-senha/redefinir
// Retorno: { updated: true }

```

* **Persistência no `authMock.js`:**
* Armazenar solicitações ativas em `db.passwordResets` dentro de `mesaplus_v2_db_v1` (array de `{ email, tipo, codigo, resetToken, verified, expiresAt }`), substituindo registros anteriores do mesmo `(email, tipo)`.
* `requestPasswordReset`: busca a conta em `db.usuarios`, `db.empresas` ou `db.ongs` (comparação de `email` case-insensitive); se inexistente, lança `AppError('NOT_FOUND', 404, 'Conta não encontrada para o e-mail e perfil informados.')`. Gera código numérico de 6 dígitos com validade de 15 minutos e retorna `mockCode` apenas no adaptador mock.
* `verifyResetCode`: valida `email`, `tipo`, `codigo` e `expiresAt > now`; em falha, lança `AppError('VALIDATION_ERROR', 400, 'Código inválido ou expirado.')`. Gera `resetToken`, marca `verified: true`, invalida o `codigo` e persiste via `writeDb`.
* `resetPassword`: valida autorização por **um** de dois caminhos: (a) `resetToken` válido em `db.passwordResets` para `(email, tipo)`; ou (b) sessão ativa em `mesaplus_v2_session` correspondente ao `userId`/`email` e `tipo` informados (fluxo vindo do perfil). Atualiza `senha` e `updatedAt` na coleção correspondente via `writeDb`, remove o registro de `db.passwordResets` e **nunca** grava `senha` na sessão `mesaplus_v2_session`.





## 6. Regras de Negócio e Fluxos por Perfil

* **Público / Auth:**
* `LandingPage` (`/`): exibe Hero com resumo do MesaPlus e botões de ação para `/cadastro` e `/login`, seguido por `<SobreNosContent/>` com as 4 seções ancoradas (`#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios`) compatíveis com os links do `PublicLayout`. Ao detectar `location.hash`, realiza `scrollIntoView({ behavior: 'smooth' })`.


* `LoginPage` (`/login`): valida via `loginSchema` ao submeter; desabilita botão e exibe `<Spinner/>` durante a requisição; em erro, exibe `toast.error(err.message)` (ex.: credenciais inválidas); em sucesso, exibe `toast.success` e redireciona imediatamente sem `setTimeout` artificial. Inclui links para `/recuperar-senha` e `/cadastro`. Se receber `location.state?.justRegistered`, exibe `toast.info` orientando o login.


* `RecuperarSenhaPage` (`/recuperar-senha`, usuário não autenticado):
1. **Etapa 1 (E-mail e Perfil):** solicita `tipo` (`usuario`, `empresa`, `ong`) e `email`. Ao sucesso, avança para Etapa 2; se `env.useMocks && res.mockCode`, exibe um aviso/toast informativo com o código mockado para facilitar QA.
2. **Etapa 2 (Código):** input numérico (`inputMode="numeric"`, `maxLength={6}`) com ações **Validar código**, **Reenviar código** (reexecuta Etapa 1) e **Alterar e-mail** (retorna à Etapa 1).
3. **Etapa 3 (Nova Senha):** campos `novaSenha` e `confirmarSenha` com toggles independentes de visualização e checklist dinâmico alimentado por `getPasswordCriteria`. Ao concluir, exibe `toast.success` e redireciona para `/login` (`replace: true`).






* **Empresa:** após login bem-sucedido, redireciona para `/app/sobre-nos` (via `DEFAULT_ROUTE_BY_ROLE.empresa`). Se acessar `/recuperar-senha` autenticada (ex.: pelo futuro botão no perfil), inicia diretamente na Etapa 3 usando `user` do `useAuth()`, permite cancelar voltando para `/app/perfil` e, ao salvar, retorna para `/app/perfil` mantendo a sessão ativa.


* **ONG:** após login bem-sucedido, redireciona para `/app/catalogo` (via `DEFAULT_ROUTE_BY_ROLE.ong`). Compartilha exatamente o mesmo comportamento autenticado na Etapa 3 de `/recuperar-senha`.


* **Usuário:** após login bem-sucedido, redireciona para `/app/catalogo` (via `DEFAULT_ROUTE_BY_ROLE.usuario`). Compartilha exatamente o mesmo comportamento autenticado na Etapa 3 de `/recuperar-senha`.



## 7. Restrições (NÃO FAZER)

* Não editar ou importar arquivos de `legacy-src/`.
* Não acoplar mocks ou acessos diretos a `localStorage` nos componentes React; toda leitura/escrita de conta e recuperação deve ocorrer via `authService` e `useAuth`.
* Não gravar chaves soltas (`email`, `userType`, `id`, `user`) no `localStorage` durante a recuperação de senha; manter o estado transitório do wizard em estado React.
* Não retornar ou armazenar `senha` no objeto `user` da sessão `mesaplus_v2_session`.


* Não usar `alert()`, `window.location.reload()` ou `setTimeout` artificial para atrasar redirecionamentos.


* Não aplicar paleta final ou estilização avançada de Design System (reservada à Fase 09); manter CSS Modules estruturais e neutros consumindo apenas os tokens base de `src/styles/tokens.css`.


* Zero referências a Azure, SAS tokens ou URLs externas de imagem.



## 8. Critérios de Pronto e Validação no Antigravity

1. `npm run build` concluído sem erros ou warnings de import/case-sensitivity.
2. Rodar `npm run dev` e validar no navegador:
* **Landing (`/`):** todas as 4 âncoras da navbar (`#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios`) rolam até suas respectivas seções; CTAs levam para `/login` e `/cadastro`.
* **Login (`/login`):** validação Zod bloqueia campos inválidos com mensagens claras (incluindo faixa 10–14 caracteres da senha); credenciais incorretas disparam `toast.error`; login com cada um dos 3 perfis seed (`empresa`, `ong`, `usuario`) redireciona para sua rota padrão (`empresa` → `/app/sobre-nos`; `ong` e `usuario` → `/app/catalogo`) e recarregar a página mantém a sessão.
* **Recuperação pública (`/recuperar-senha`):** e-mail inexistente retorna erro amigável; e-mail válido gera código mockado, Etapa 2 rejeita código errado e aceita o válido, Etapa 3 valida critérios em tempo real e atualiza a senha no `mockStorage`; após redirecionar para `/login`, a senha antiga falha e a nova senha autentica com sucesso.
* **Alteração autenticada (`/recuperar-senha` logado):** abre diretamente na Etapa 3 sem exigir e-mail/código, altera a senha no `mockStorage` e retorna para `/app/perfil` mantendo a sessão válida (após logout, login funciona com a nova senha).


3. Aplicar em `docs/STATUS.md` exatamente a atualização definida na Seção 9.

## 9. Atualização do `STATUS.md`

Ao concluir o build e a validação desta fase, o Antigravity deve atualizar `docs/STATUS.md` com:

* **Fase Atual:**
* `Fase 03 — Público, Login e Recuperação de Senha (100% concluída)`
* `Pronto para iniciar: Fase 04 (04-cadastros-perfis.md)`


* **Marcar como concluído (`[x]`):**
* `src/components/institutional/SobreNosContent.jsx` e `LandingPage` completos com âncoras funcionais (`#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios`) e CTAs para `/login` e `/cadastro`
* `src/schemas/authSchemas.js` unificando validações de login, código de recuperação e critérios de senha (10–14 caracteres, maiúscula, minúscula e caractere especial)
* Métodos de recuperação de senha (`requestPasswordReset`, `verifyResetCode`, `resetPassword`) integrados em `authService` (`authMock.js` + `authHttp.js`) com persistência no `mockStorage`
* `LoginPage` com React Hook Form + Zod, toasts `sonner` e redirecionamento automático por perfil (`empresa`, `ong`, `usuario`)
* `RecuperarSenhaPage` unificada em 3 etapas com suporte a entrada autenticada direta na etapa de nova senha


* **Última Entrega:** Conclusão da Fase 03 com a implementação da `LandingPage` + `SobreNosContent`, `authSchemas.js`, extensão de recuperação de senha no `authService` (`authMock.js` e `authHttp.js`), `LoginPage` completa com validação Zod e redirecionamento por perfil, e `RecuperarSenhaPage` em 3 etapas com suporte híbrido para usuários autenticados.
* **Próximos Passos:** Iniciar a Fase 04 (`04-cadastros-perfis.md`) — implementar `HudCadastrosPage`, `CadastroPage` unificada (`/cadastro/:tipo` para `usuario`, `empresa`, `ong`), `cadastroSchemas.js` com máscaras e validação de dígitos verificadores de CPF/CNPJ, e persistência de novos cadastros no `mockStorage`.


* **Pendências e Alertas:** Remover menção a `LandingPage`, `LoginPage` e `RecuperarSenhaPage` como placeholders; manter o alerta de que as páginas das Fases 04 a 08 (`HudCadastrosPage`, `CadastroPage` e páginas em `src/pages/app/`) seguem em estado placeholder e que o refinamento visual do Design System permanece reservado à Fase 09.