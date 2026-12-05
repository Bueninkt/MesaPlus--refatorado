# Plano 08 — Perfil Unificado e Sobre Nós

## 1. Objetivo

Implementar a camada de validação e serviços de perfil (`perfilSchemas.js` e `perfilService` com adaptadores mock e HTTP), entregar a página unificada `MeuPerfilPage` (`/app/perfil`) focada nos dados cadastrais dos três perfis (`usuario`, `empresa`, `ong`) com upload/remoção de foto no padrão Cloudinary, sincronização reativa da sessão via `AuthContext.updateUser` e atalho autenticado para `/recuperar-senha`, além de concluir a página institucional autenticada `SobreNosPage` (`/app/sobre-nos`) reutilizando `SobreNosContent`.

## 2. Pré-requisitos e Estado Esperado

Baseado na arquitetura consolidada nas Fases 01 a 07 (`ARQUITETURA.md`, Seções 2, 4 e 7), os seguintes módulos já devem existir em `src/`:

* `src/config/env.js` e `src/config/navigation.js` (links `/app/perfil` e `/app/sobre-nos` ativos para `empresa`, `ong` e `usuario`).
* `src/contexts/AuthContext.jsx` e `src/hooks/useAuth.js` expondo `user`, `role`, `updateUser` e gerenciamento da sessão `mesaplus_v2_session`.
* `src/schemas/commonSchemas.js` (`nomeSchema`, `emailSchema`, `telefoneSchema`, `enderecoSchema` sem travas legadas).
* `src/utils/masks.js` (`maskPhone`, `maskCPF`, `maskCNPJ`, `unmaskDigits`) e `src/utils/errors.js` (`AppError`).
* `src/services/mockStorage.js` (`readDb`, `writeDb`, `withDelay`), `src/services/httpClient.js` e `src/services/mediaService.js` (`uploadImage`, `removeImage` no formato `{ url, publicId }`).
* `src/components/ui/` (`Button`, `Input`, `Card`, `Spinner`, `ImageUpload`), `src/assets/images/placeholder-avatar.svg` e `src/components/institutional/SobreNosContent.jsx`.
* `src/pages/auth/RecuperarSenhaPage/` com suporte ao fluxo híbrido (etapa de nova senha acessível por usuário autenticado).
* `src/pages/app/MeusAlimentosEmpresaPage/` (`/app/empresa/alimentos`) já desacoplada do perfil da empresa.



## 3. Referências no Legado (Somente Leitura)

* `legacy-src/pagesEmpresa/meuPerfilEmpresa/meuPerfilEmpresa.jsx` — Consultar campos da empresa (`nome`, `email`, `telefone`, `endereco`, `cnpj` somente leitura, foto) e atalho de senha. **Corrigir/Ignorar:** remover Azure Blob Storage (`SAS_TOKEN`), `URL_FOTO_PADRAO` (`image2url.com`), limite de 18 caracteres em `nome`, manipulação de hash/`senha`, `window.location.reload()` e a seção "Meus Alimentos Cadastrados" (já migrada para `/app/empresa/alimentos`).


* `legacy-src/pagesOng/MeuPerfilOng/meuPerfilOng.jsx` — Consultar seção "Dados de contato" (`nome`, `email`, `telefone`, foto, sem CPF/CNPJ) e card "Atualizar Senha". **Corrigir/Ignorar:** remover Azure, `URL_FOTO_PADRAO`, limite de 18 caracteres em `nome` e envio de `senha: ""` no `PUT`.


* `legacy-src/pagesUsuario/MeuPerfilUsuario/MeuPerfilUsuario.jsx` — Consultar seção "Dados da conta" com `CPF` somente leitura mascarado e campos editáveis (`nome`, `email`, `telefone`, foto). **Corrigir/Ignorar:** remover Azure, `URL_FOTO_PADRAO` e envio de `senha: ""` no `PUT`.


* `legacy-src/pagesEmpresa/sobreNosEmpresa/sobreNosEmpresa.jsx`, `legacy-src/pagesOng/SobreNosOng/sobreNosOng.jsx` e `legacy-src/pagesUsuario/sobreNosUsuario/sobreNosUsuario.jsx` — Consultar apenas a renderização do conteúdo institucional na área autenticada; **ignorar** a triplicação de páginas e navbars específicas.



## 4. Arquivos a Criar ou Alterar em `src/`

* `[CRIAR] src/schemas/perfilSchemas.js` — Schemas Zod de edição cadastral por perfil (`perfilUsuarioSchema`, `perfilEmpresaSchema`, `perfilOngSchema`, `getPerfilSchemaByRole`) reutilizando `commonSchemas.js`, sem campo `senha` e sem travas legadas.
* `[CRIAR] src/services/adapters/mock/perfilMock.js` — Adaptador mock (`getProfile`, `updateProfile`) em `mockStorage.js` com validação de unicidade de e-mail por perfil e sanitização de `senha`.
* `[CRIAR] src/services/adapters/http/perfilHttp.js` — Adaptador HTTP (`getProfile`, `updateProfile`) via `httpClient.js` pronto para Node.js (Render) + MySQL + Cloudinary.
* `[CRIAR] src/services/perfilService.js` — Facade alternando entre `perfilMock` e `perfilHttp` conforme `env.useMocks`.
* `[ALTERAR] src/pages/app/MeuPerfilPage/MeuPerfilPage.jsx` — Substituir placeholder pela tela unificada de perfil cadastral com blocos condicionais por `role`, `ImageUpload`, sincronização via `AuthContext.updateUser` e atalho para `/recuperar-senha`.
* `[CRIAR] src/pages/app/MeuPerfilPage/MeuPerfilPage.module.css` — Layout limpo e semântico utilizando exclusivamente tokens neutros de `src/styles/tokens.css`.
* `[ALTERAR] src/pages/app/SobreNosPage/SobreNosPage.jsx` — Substituir placeholder pela página autenticada reutilizando `SobreNosContent`.
* `[CRIAR] src/pages/app/SobreNosPage/SobreNosPage.module.css` — Container estrutural mínimo para `SobreNosPage`.
* `[ALTERAR] src/router.jsx` — Confirmar vinculação definitiva de `MeuPerfilPage` (`/app/perfil`) e `SobreNosPage` (`/app/sobre-nos`) sob `AppLayout` e `ProtectedRoute` para `['empresa', 'ong', 'usuario']`.



## 5. Contratos de Dados e Serviços (`src/services/`)

Seguir integralmente os contratos de `Usuario`, `Empresa`, `Ong`, `MediaAsset`, regras de unicidade (`tipo + email`) e padrão **Facade + Adapter** definidos nas Seções 5.1 a 5.4 e Seção 6 de `ARQUITETURA.md`.

### 5.1 Schemas (`src/schemas/perfilSchemas.js`)

Importar `nomeSchema`, `emailSchema`, `telefoneSchema` e `enderecoSchema` de `src/schemas/commonSchemas.js` (não reescrever regex nem aplicar `maxLength={15}`/`18` ou obrigatoriedade de inicial maiúscula):

```js
export const perfilUsuarioSchema = z.object({
  nome: nomeSchema,
  email: emailSchema,
  telefone: telefoneSchema,
});

export const perfilOngSchema = z.object({
  nome: nomeSchema,
  email: emailSchema,
  telefone: telefoneSchema,
});

export const perfilEmpresaSchema = z.object({
  nome: nomeSchema,
  email: emailSchema,
  telefone: telefoneSchema,
  endereco: enderecoSchema,
});

export function getPerfilSchemaByRole(role) { /* 'usuario' | 'empresa' | 'ong' */ }

```

### 5.2 Facade (`src/services/perfilService.js`) e Endpoints HTTP (`perfilHttp.js`)

```js
// Facade
export const perfilService = {
  getProfile: (tipo, id) => adapter.getProfile(tipo, id),
  updateProfile: (tipo, id, payload) => adapter.updateProfile(tipo, id, payload),
};

```

Mapeamento de recursos em `perfilHttp.js` (`RESOURCE_BY_ROLE = { usuario: '/usuarios', empresa: '/empresas', ong: '/ongs' }`):

* `getProfile(tipo, id)` → `GET ${resource}/${id}` → `Promise<Usuario Empresa Ong |>` (sem `senha`).
* `updateProfile(tipo, id, payload)` → `PUT ${resource}/${id}` → `Promise<Usuario Empresa Ong |>` (sem `senha`).
* **Payloads aceitos (whitelist estrita; nunca incluir `senha`, `cpf` ou `cnpjMei`):**
* `usuario` e `ong`: `{ nome, email, telefone, foto }`
* `empresa`: `{ nome, email, telefone, endereco, foto }`


* `telefone` deve ser enviado apenas com dígitos (`unmaskDigits`), `nome`/`email`/`endereco` com `.trim()`, e `foto` no formato `MediaAsset | null` (`{ url, publicId } | null`).



### 5.3 Regras do Adaptador Mock (`src/services/adapters/mock/perfilMock.js`)

* Mapear `tipo` para a coleção em `mockStorage.js` (`mesaplus_v2_db_v1`): `usuario → usuarios`, `empresa → empresas`, `ong → ongs`.
* **`getProfile(tipo, id)`:** executar dentro de `withDelay`; buscar por `Number(id)`. Se não encontrado, lançar `AppError({ code: 'NOT_FOUND', status: 404, message: 'Perfil não encontrado.' })`. Retornar clone sanitizado removendo `senha` (ou `senhaHash`).
* **`updateProfile(tipo, id, payload)`:** executar dentro de `withDelay`:
1. Localizar registro na coleção correspondente (`404 NOT_FOUND` se ausente).
2. Normalizar `email = payload.email.trim().toLowerCase()` e verificar duplicidade **apenas dentro da mesma coleção (`tipo`)** desconsiderando o próprio registro (`item.id !== Number(id)`). Em caso de conflito, lançar `AppError({ code: 'CONFLICT', status: 409, message: 'Este e-mail já está em uso neste perfil.', fieldErrors: { email: 'Este e-mail já está cadastrado neste perfil.' } })`.
3. Aplicar apenas campos permitidos (`nome`, `email`, `telefone` somente dígitos, `foto`, e `endereco` exclusivamente para `empresa`), atualizar `updatedAt: new Date().toISOString()`, preservando intactos `id`, `tipo`, `senha`, `createdAt`, `cpf` (em `usuario`) e `cnpjMei` (em `empresa`).
4. Persistir com `writeDb(db)` e retornar o objeto sanitizado (sem `senha`).





### 5.4 Integração com `ImageUpload` e `mediaService`

* Quando `foto` for `null`, exibir `placeholder-avatar.svg` (`src/assets/images/placeholder-avatar.svg`) como fallback local.
* Em modo edição, o componente `ImageUpload` realiza upload via `mediaService.uploadImage(file, 'perfis')`, mantendo o novo `MediaAsset` em estado local de rascunho (`draftFoto`).
* Ao clicar em **Remover foto**, definir `draftFoto = null`.
* **Ao Cancelar:** restaurar `draftFoto` para `profile.foto`; se houver um upload temporário não salvo (`draftFoto.publicId !== profile.foto?.publicId`), chamar `mediaService.removeImage(draftFoto.publicId)` em *best-effort* (`try/catch` silencioso).
* **Ao Salvar com sucesso:** se a foto anterior possuía `publicId` diferente da foto salva (substituição ou remoção), chamar `mediaService.removeImage(previousPublicId)` em *best-effort* sem comprometer o fluxo.



## 6. Regras de Negócio e Fluxos por Perfil

* **Público / Auth:**
* `/app/perfil` e `/app/sobre-nos` exigem autenticação via `ProtectedRoute` (`allowedRoles={['empresa', 'ong', 'usuario']}`); acessos não autenticados redirecionam para `/login`.
* Em `MeuPerfilPage`, o card **Segurança / Alterar Senha** navega para `/recuperar-senha` (fluxo híbrido autenticado já previsto na Fase 03) sem exigir envio de código por e-mail; caso necessário, enviar `state: { fromProfile: true }` para destacar o retorno ao perfil.
* Em `SobreNosPage` (`/app/sobre-nos`), renderizar `SobreNosContent` dentro do `AppLayout` para os três perfis, sem cabeçalho/botões da área pública.
* Em `MeuPerfilPage`, ao salvar com sucesso, chamar `updateUser(updatedProfile)` do `AuthContext` para atualizar imediatamente o usuário na `AppNavbar` e na chave `mesaplus_v2_session`, exibir `toast.success('Perfil atualizado com sucesso!')` e retornar ao modo visualização. Erros `AppError` com `fieldErrors` (como `409 CONFLICT` em `email`) devem ser aplicados no formulário via `setError` além de exibidos com `toast.error`.




* **Empresa (`role === 'empresa'`):**
* Exibe bloco cadastral da empresa com `CNPJ/MEI` somente leitura formatado por `maskCNPJ` (`disabled`/`readOnly`, fora do payload de `PUT`) e campos editáveis `nome`, `email`, `telefone` (mascarado por `maskPhone`), `endereco` e `foto`.
* Não exibe listagem de alimentos cadastrados (pode exibir apenas link opcional para `/app/empresa/alimentos`).




* **ONG (`role === 'ong'`):**
* Exibe seção **Dados de contato** com campos editáveis `nome`, `email`, `telefone` (`maskPhone`) e `foto`.
* Não renderiza campos `CPF`, `CNPJ/MEI` nem `endereco`.




* **Usuário (`role === 'usuario'`):**
* Exibe seção **Dados da conta** com `CPF` somente leitura formatado por `maskCPF` (`disabled`/`readOnly`, fora do payload de `PUT`) e campos editáveis `nome`, `email`, `telefone` (`maskPhone`) e `foto`.





## 7. Restrições (NÃO FAZER)

* Não editar ou importar arquivos de `legacy-src/`.
* Não acoplar mocks ou chamadas diretas a `localStorage` nos componentes React.
* Não incluir campo de senha em `perfilSchemas.js`, no formulário de `MeuPerfilPage` ou nos payloads de `perfilService` (nunca enviar `senha: ""` nem retornar hash de senha).
* Não usar Azure Blob Storage, `SAS_TOKEN` ou URLs externas hardcoded (`image2url.com`).
* Não reintroduzir travas legadas de nome (`maxLength={15}`/`18` ou obrigatoriedade de inicial maiúscula).
* Não usar `window.location.reload()` nem `alert()` nativo (usar `AuthContext.updateUser` e `sonner`).
* Não incluir a listagem de alimentos cadastrados da empresa dentro de `MeuPerfilPage` (responsabilidade exclusiva de `MeusAlimentosEmpresaPage`).
* Não antecipar identidade visual final, paleta definitiva ou polimento de Design System (reservados para a Fase 09).



## 8. Critérios de Pronto e Validação no Antigravity

1. `npm run build` concluído sem erros de compilação ou case-sensitivity.
2. Validar no navegador (`npm run dev`):
* **Usuário (`/app/perfil`):** confirmar `CPF` mascarado somente leitura; editar `nome` (inclusive iniciado com minúscula e >18 chars), `email` e `telefone`; enviar nova foto via `ImageUpload` e testar **Remover foto** (retorno ao `placeholder-avatar.svg`); salvar, verificar atualização imediata na navbar (`updateUser`) e persistência após `F5`.
* **Empresa (`/app/perfil`):** confirmar `CNPJ/MEI` mascarado somente leitura, edição de `endereco` e demais campos, e ausência da lista de alimentos no perfil.
* **ONG (`/app/perfil`):** confirmar seção de contato sem `CPF`/`CNPJ`/`endereco`; editar campos, clicar em **Cancelar** e validar restauração integral dos dados originais.
* **Unicidade de e-mail e segurança:** tentar salvar e-mail pertencente a outra conta do **mesmo perfil** (validar erro `409` no campo `email`); confirmar que salvar e-mail já usado em **outro perfil** é permitido; inspecionar `mesaplus_v2_session` no DevTools confirmando ausência do campo `senha`.
* **Atalho de senha:** clicar em **Alterar Senha** em `/app/perfil`, confirmar redirecionamento autenticado para `/recuperar-senha` na etapa de nova senha e validar alteração efetiva.
* **Sobre Nós (`/app/sobre-nos`):** acessar pelos três perfis (`usuario`, `empresa`, `ong`) confirmando renderização de `SobreNosContent` dentro do `AppLayout`.


3. Aplicar em `docs/STATUS.md` exatamente a atualização definida na Seção 9.

## 9. Atualização do `STATUS.md`

Ao concluir o build e a validação desta fase, o Antigravity deve atualizar `docs/STATUS.md` com:

* **Fase Atual:** `Fase 09 — Design System e Responsividade` (pronta para iniciar).


* **Marcar como concluído (`[x]`):**
* `src/schemas/perfilSchemas.js` (validação cadastral por role reutilizando `commonSchemas.js`, sem senha e sem travas legadas)
* `src/services/perfilService.js`, `src/services/adapters/mock/perfilMock.js` e `src/services/adapters/http/perfilHttp.js` (unicidade de e-mail por perfil e tráfego sem senha)
* `src/pages/app/MeuPerfilPage/` (perfil unificado para `usuario`, `empresa` e `ong`, `ImageUpload`/`mediaService`, sincronização via `AuthContext.updateUser` e atalho para `/recuperar-senha`)
* `src/pages/app/SobreNosPage/` (página autenticada reutilizando `SobreNosContent`)
* Integração final de `/app/perfil` e `/app/sobre-nos` em `src/router.jsx`


* **Última Entrega:** Implementados os schemas cadastrais por perfil (`perfilSchemas.js`) e o `perfilService` (mock + HTTP com unicidade de e-mail por perfil e sem tráfego de senha). Substituídos os placeholders pelas páginas definitivas `MeuPerfilPage` (com blocos condicionais por role, upload/remoção de foto via `mediaService`, sincronização imediata via `AuthContext.updateUser` e atalho autenticado para `/recuperar-senha`) e `SobreNosPage` (reutilizando `SobreNosContent`).
* **Próximos Passos:** Iniciar a **Fase 09 — Design System e Responsividade** (`docs/planos/09-design-system-responsividade.md`) para consolidar paleta, tipografia e tokens em `src/styles/tokens.css`, refinar primitivos em `src/components/ui/`, aplicar responsividade mobile/tablet/desktop, revisar acessibilidade e realizar higiene de assets.


* **Pendências e Alertas:** Remover eventuais pendências sobre placeholders de `/app/perfil` e `/app/sobre-nos`; manter apenas os itens previstos para a Fase 09 (estilização final, responsividade e higiene de assets) e Fase 10 (auditoria de `adapters/http/*`, QA E2E e deploy na Vercel).