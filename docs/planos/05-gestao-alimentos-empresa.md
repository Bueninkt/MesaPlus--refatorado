# Plano 05 — Gestão de Alimentos (Empresa)

## 1. Objetivo

Implementar o fluxo completo de gestão de alimentos do perfil `empresa` no **MesaPlus v2**, entregando os primitivos de UI reutilizáveis (`Modal`, `Badge`, `Pagination`, `EmptyState`, `ImageUpload` integrado ao `mediaService`), o hook `usePagination`, as validações em `alimentoSchemas.js`, a camada `alimentosService` (adaptador mock com recálculo dinâmico de validade para `'vencido'` e adaptador HTTP), os componentes de domínio (`AlimentoForm`, `AlimentoCard`, `AlimentoModal` com edição inline via `canEdit` sem recarregamento de página) e as páginas autenticadas `MeusAlimentosEmpresaPage` (`/app/empresa/alimentos`) e `CadastrarAlimentoPage` (`/app/empresa/alimentos/novo`), mantendo estilos neutros preparatórios para a Fase 09.

## 2. Pré-requisitos e Estado Esperado

* Fundação da Fase 01 operacional: `src/config/env.js`, `src/styles/` (`reset.css`, `tokens.css`, `global.css`), `src/utils/` (`formatters.js`, `errors.js`), `src/schemas/commonSchemas.js`, `src/mocks/seedData.js`, `src/services/mockStorage.js`, `src/services/httpClient.js`, `src/services/mediaService.js`, `src/services/catalogoAuxService.js` e `src/assets/images/placeholder-alimento.svg`.
* Autenticação, layouts e rotas das Fases 02 a 04 operacionais: `AuthContext` + `useAuth`, `ProtectedRoute`, `AppLayout` + `AppNavbar`, `src/config/navigation.js`, `sonner` (`Toaster`) em `src/App.jsx`, primitivos básicos (`Button`, `Input`, `Select`, `Card`, `Spinner`) e rotas `/app/empresa/alimentos` e `/app/empresa/alimentos/novo` protegidas para `allowedRoles={['empresa']}` em `src/router.jsx`.



## 3. Referências no Legado (Somente Leitura)

* `legacy-src/pagesEmpresa/cadastrarAlimentosEmpresa/cadastrarAlimentosEmpresa.jsx` — Consultar campos do cadastro (`nome`, `data_de_validade`, `peso`, `id_tipo_peso`, `quantidade`, `descricao`, `imagem`, `categorias`), carregamento de categorias/tipos de peso e bloqueio do botão de submit durante upload. **Corrigir/Ignorar:** descartar totalmente o upload direto para Azure Blob Storage (`SAS_TOKEN`), corrigir a inversão de nomes `[day, month, year]` na validação de data, substituir `validateField` manual por Zod (`alimentoSchemas.js`) e ampliar `nome` para até 60 caracteres sem remover dígitos (permitindo nomes como `"Arroz Tipo 1"`).


* `legacy-src/components/modalAlimento/modalAlimento.jsx` — Consultar props (`canEdit`, `onUpdateSuccess`, `inline`), visualização detalhada e alternância para edição inline. **Corrigir/Ignorar:** descartar Azure e `alert()`, tratar `tipoPeso` como objeto único `{ id, tipo }` (não `tipoPeso[0]`) e permitir editar também `tipoPesoId` e `categoriaIds` reutilizando `AlimentoForm`.


* `legacy-src/pagesEmpresa/meuPerfilEmpresa/meuPerfilEmpresa.jsx` — Consultar apenas o bloco `"Meus Alimentos Cadastrados"` (listagem, exclusão e disparo do modal em modo edição). **Corrigir/Ignorar:** manter a gestão desacoplada do perfil em `/app/empresa/alimentos` e eliminar `window.location.reload()` em `onUpdateSuccess`, atualizando o estado local de forma reativa.


* `legacy-src/components/AlimentoCard/AlimentoCard.jsx` — Consultar dados resumidos exibidos no card (imagem com fallback, nome, validade, peso + unidade, quantidade e ação de exclusão).



## 4. Arquivos a Criar ou Alterar em `src/`

**Primitivos de UI (`src/components/ui/`) — estilos neutros com tokens de `tokens.css`:**

* `[CRIAR se ausente] src/components/ui/Textarea/Textarea.jsx` e `Textarea.module.css` — campo multilinha acessível (`label`, `error`, `maxLength`, contador opcional e `forwardRef` compatível com `react-hook-form`).
* `[CRIAR] src/components/ui/Modal/Modal.jsx` e `Modal.module.css` — diálogo acessível (`role="dialog"`, `aria-modal="true"`, fechamento via `Escape` e overlay, travamento de scroll do `body`, título e botão fechar).
* `[CRIAR] src/components/ui/Badge/Badge.jsx` e `Badge.module.css` — indicador compacto com variantes semânticas neutras (`neutral`, `success`, `warning`, `danger`, `info`) para `AlimentoStatus` e categorias.
* `[CRIAR] src/components/ui/Pagination/Pagination.jsx` e `Pagination.module.css` — navegação paginada (`Anterior`, indicador/botões de página, `Próxima`) com estados `disabled` e atributos ARIA.
* `[CRIAR] src/components/ui/EmptyState/EmptyState.jsx` e `EmptyState.module.css` — estado vazio padronizado (`icon`, `title`, `description`, `action`).
* `[CRIAR] src/components/ui/ImageUpload/ImageUpload.jsx` e `ImageUpload.module.css` — seletor/dropzone (`image/png, image/jpeg, image/webp`), preview, remoção, feedback de loading e integração com `mediaService` emitindo `MediaAsset | null`.

**Hook e Validação:**

* `[CRIAR] src/hooks/usePagination.js` — hook de paginação para listas client-side ou controle sincronizado de página/total, incluindo ajuste automático ao excluir o último item da página atual.
* `[CRIAR] src/schemas/alimentoSchemas.js` — schemas Zod `createAlimentoSchema` e `updateAlimentoSchema` + helper de normalização de valores numéricos.

**Serviços (`src/services/`):**

* `[CRIAR] src/services/adapters/mock/alimentosMock.js` — CRUD no `mockStorage` com JOIN (`empresa`, `tipoPeso`, `categorias`), checagem de propriedade da empresa e recálculo dinâmico de validade para `'vencido'`.
* `[CRIAR] src/services/adapters/http/alimentosHttp.js` — implementação HTTP via `httpClient` pronta para a futura API Node.js.
* `[CRIAR] src/services/alimentosService.js` — facade que seleciona `alimentosMock` ou `alimentosHttp` conforme `env.useMocks`.

**Componentes de Domínio (`src/components/domain/`):**

* `[CRIAR] src/components/domain/AlimentoForm/AlimentoForm.jsx` e `AlimentoForm.module.css` — formulário compartilhado para criação e edição (`react-hook-form` + `zodResolver`, checkboxes de categorias, select de `tipoPeso` e `ImageUpload`).
* `[CRIAR] src/components/domain/AlimentoCard/AlimentoCard.jsx` e `AlimentoCard.module.css` — card de alimento com `variant` (`'empresa' | 'catalogo' | 'pedido'`), badge de status, imagem com fallback `placeholder-alimento.svg` e ações contextuais.
* `[CRIAR] src/components/domain/AlimentoModal/AlimentoModal.jsx` e `AlimentoModal.module.css` — modal de detalhes com suporte a `canEdit`, alternando para edição inline via `AlimentoForm` e disparando `onUpdateSuccess(alimentoAtualizado)`.

**Páginas e Roteamento:**

* `[CRIAR] src/pages/app/MeusAlimentosEmpresaPage/MeusAlimentosEmpresaPage.jsx` e `MeusAlimentosEmpresaPage.module.css` — listagem paginada de alimentos da empresa, abertura do modal de edição inline e exclusão com confirmação.
* `[CRIAR] src/pages/app/CadastrarAlimentoPage/CadastrarAlimentoPage.jsx` e `CadastrarAlimentoPage.module.css` — tela dedicada de cadastro utilizando `AlimentoForm`.
* `[ALTERAR] src/router.jsx` — substituir os placeholders de `/app/empresa/alimentos` e `/app/empresa/alimentos/novo` por `MeusAlimentosEmpresaPage` e `CadastrarAlimentoPage`.
* `[ALTERAR se necessário] src/utils/formatters.js` — assegurar `formatDateBR`, `formatPeso(peso, tipoPeso)` e `formatStatus(status)` cobrindo `'disponivel' | 'esgotado' | 'vencido' | 'inativo'`.



## 5. Contratos de Dados e Serviços (`src/services/`)

Seguir integralmente os contratos definidos em `ARQUITETURA.md`: `MediaAsset` (Seção 5.1), `Categoria` e `TipoPeso` (Seção 5.5), `Alimento`, `AlimentoStatus`, `AlimentoFilters` e payloads (Seção 5.6), `PaginatedResponse` e `AppErrorShape` (Seção 5.9) e padrão Facade + Adapter (Seção 6).

### 5.1 Assinaturas de `alimentosService` e Endpoints HTTP (`alimentosHttp.js`)

```js
// src/services/alimentosService.js
alimentosService.list(filters?)                      // GET    /alimentos (query: categoriaId, empresaId, dataValidadeAte, busca, apenasDisponiveis, page, pageSize) -> Promise<PaginatedResponse<Alimento>>
alimentosService.getById(id)                         // GET    /alimentos/:id -> Promise<Alimento>
alimentosService.listByEmpresa(empresaId, params?)   // GET    /empresas/:empresaId/alimentos?page=1&pageSize=6 -> Promise<PaginatedResponse<Alimento>>
alimentosService.create(payload)                     // POST   /alimentos -> Promise<Alimento>
alimentosService.update(id, payload)                 // PUT    /alimentos/:id -> Promise<Alimento>
alimentosService.remove(id)                          // DELETE /alimentos/:id -> Promise<{ removed: true, id: number }>

```

### 5.2 Regras do Adaptador Mock (`alimentosMock.js`)

* **Storage:** ler/gravar em `mesaplus_v2_db_v1` via `mockStorage` (`readDb`, `writeDb`, `nextId`, `withDelay`) e validar sessão ativa em `mesaplus_v2_session`.


* **Recálculo Dinâmico de Validade (`resolveAlimentoStatus`):** aplicar em toda leitura (`list`, `getById`, `listByEmpresa`) e escrita (`create`, `update`) usando a data local `YYYY-MM-DD` (sem deslocamento UTC):
1. Se `alimento.status === 'inativo'`, manter `'inativo'`.
2. Senão, se `alimento.dataValidade < hojeLocal`, retornar `'vencido'`.
3. Senão, se `Number(alimento.quantidade) <= 0`, retornar `'esgotado'`.
4. Caso contrário, retornar `'disponivel'`.


* **Hidratação (JOIN):** montar `empresa` (`{ id, nome, endereco, foto }`), `tipoPeso` (`{ id, tipo }`) e `categorias` (`Categoria[]`) a partir das coleções do `mockStorage` antes de retornar qualquer `Alimento`.
* **Autorização:** `create`, `update` e `remove` exigem sessão autenticada com `user.tipo === 'empresa'` (`403 FORBIDDEN` caso contrário); `update` e `remove` exigem `alimento.empresaId === user.id` (`403 FORBIDDEN`) e lançam `404 NOT_FOUND` se o ID não existir.
* **Filtro `list(filters)`:** já suportar combinação AND de `categoriaId`, `empresaId`, `dataValidadeAte`, `busca` (case-insensitive em `nome` e `descricao`), `apenasDisponiveis` (`status === 'disponivel'`), `page` e `pageSize`, preparando o serviço para a Fase 06 sem retrabalho.
* **Limpeza de mídia:** ao remover um alimento ou substituir sua imagem em `update`, acionar `mediaService.removeImage(oldPublicId)` apenas após confirmar a operação e somente se `oldPublicId` diferir da nova imagem.

### 5.3 Regras de Validação (`src/schemas/alimentoSchemas.js`)

* `nome`: `string().trim()`, mín. `2`, máx. `60` caracteres.
* `descricao`: `string().trim()`, mín. `10`, máx. `500` caracteres.
* `dataValidade`: `YYYY-MM-DD`, reutilizando regra de data não passada (`>= hoje` local) de `commonSchemas.js`.
* `quantidade`: número inteiro (`z.coerce.number().int()`) — mín. `1` em `createAlimentoSchema` e mín. `0` em `updateAlimentoSchema` (permitindo marcar estoque zerado → `'esgotado'`).
* `peso`: número positivo (`z.coerce.number().positive()`), arredondado/validado para até 2 casas decimais.
* `tipoPesoId`: inteiro positivo obrigatório (`> 0`).
* `categoriaIds`: `z.array(z.number().int().positive()).min(1, 'Selecione ao menos uma categoria.')`.
* `imagem`: objeto `{ url: z.string().min(1), publicId: z.string().min(1) }` obrigatório (`"A foto do alimento é obrigatória."`).

### 5.4 Contrato de `usePagination.js` e `ImageUpload`

```js
// src/hooks/usePagination.js
usePagination({ totalItems, pageSize = 6, initialPage = 1 })
// Retorna: { page, pageSize, totalPages, setPage, nextPage, prevPage, resetPage, clampPage }
// clampPage(nextTotalItems) ajusta automaticamente `page` para `Math.max(1, Math.ceil(nextTotalItems / pageSize))` quando necessário.

// src/components/ui/ImageUpload/ImageUpload.jsx
// Props: { value, onChange, folder = 'alimentos', label, error, disabled, onUploadingChange }

```

## 6. Regras de Negócio e Fluxos por Perfil

* **Público / Auth:** usuários não autenticados que acessarem `/app/empresa/alimentos` ou `/app/empresa/alimentos/novo` são redirecionados para `/login` pelo `ProtectedRoute`.


* **Empresa:**
* **Home de Gestão (`/app/empresa/alimentos`):** exibe apenas os alimentos da empresa logada (`listByEmpresa(user.id, { page, pageSize: 6 })`), mostrando todos os status (`disponivel`, `esgotado`, `vencido`, `inativo`) com `Badge` correspondente e CTA `"Cadastrar Alimento"` apontando para `/app/empresa/alimentos/novo`. Se não houver alimentos, renderiza `EmptyState` com ação direta para cadastro.
* **Cadastro (`/app/empresa/alimentos/novo`):** busca categorias e tipos de peso via `catalogoAuxService`; `ImageUpload` envia a foto ao selecionar o arquivo via `mediaService.uploadImage(file, { folder: 'alimentos' })` (com compressão canvas já implementada na Fase 01) e notifica `onUploadingChange` para bloquear o submit durante o envio; ao concluir `alimentosService.create`, exibe `toast.success` e redireciona para `/app/empresa/alimentos`.


* **Edição Inline (`AlimentoModal` com `canEdit={true}`):** ao clicar em um `AlimentoCard`, busca detalhes atualizados via `alimentosService.getById(id)`. No modo visualização, exibe imagem, status, validade (`formatDateBR`), peso (`formatPeso`), quantidade, categorias e descrição. Ao clicar em `"Editar"`, alterna para `AlimentoForm` preenchido com os dados atuais; **Cancelar** descarta alterações sem remover a imagem original persistida; **Salvar** chama `alimentosService.update`, atualiza o estado do modal para o modo visualização, exibe `toast.success` e executa `onUpdateSuccess(alimentoAtualizado)` para atualizar a listagem em memória sem `window.location.reload()`.


* **Exclusão:** acionar `"Excluir"` no card (ou no modal) abre um `Modal` de confirmação acessível; confirmada a exclusão, executa `alimentosService.remove(id)`, atualiza a lista reativamente, ajusta a página caso a página atual fique vazia e exibe `toast.success`.


* **ONG e Usuário:** acesso negado às rotas `/app/empresa/*` pelo `ProtectedRoute` (redirecionamento para `/app/catalogo`). `AlimentoCard` e `AlimentoModal` devem respeitar `variant` e `canEdit` para serem reaproveitados diretamente nas Fases 06 e 07 (sem renderizar botões de reserva nesta fase).



## 7. Restrições (NÃO FAZER)

* Não editar ou importar arquivos de `legacy-src/`.
* Não acoplar mocks ou `localStorage` diretamente nos componentes React.
* Zero referências, URLs, headers ou SDKs da Azure ou `image2url.com`.


* Não usar `window.location.reload()`, `window.alert()` ou `window.confirm()`.
* Não implementar `CatalogoPage`, `FiltrosCatalogo`, `CarrosselEmpresas`, `EmpresaModal` ou reserva/pedidos nesta fase (escopos das Fases 06 e 07).


* Não aplicar paleta final, tipografia definitiva ou refinamentos visuais do Design System (exclusivos da Fase 09); usar apenas tokens neutros de `src/styles/tokens.css` e CSS Modules semânticos.



## 8. Critérios de Pronto e Validação no Antigravity

1. `npm run build` concluído sem erros de compilação, resolução de módulos ou case-sensitivity.
2. Validação manual no navegador via `npm run dev` (`VITE_USE_MOCKS=true`):
* Autenticar com conta seed de `empresa`, confirmar redirecionamento para `/app/empresa/alimentos` e listagem exclusiva dos alimentos dessa empresa com `Badge` de status e paginação.
* Navegar para `/app/empresa/alimentos/novo`, submeter vazio e validar erros Zod; enviar arquivo inválido ou > 5 MB no `ImageUpload` e confirmar rejeição amigável; enviar imagem válida (PNG/JPG/WEBP), confirmar preview, submit bloqueado durante upload e cadastro com redirecionamento e toast de sucesso.
* Clicar em um card, abrir o `AlimentoModal`, entrar no modo edição (`canEdit`), alterar campos (incluindo quantidade, peso, categorias e imagem), salvar e confirmar atualização imediata no modal e na lista **sem reload** (mantida após recarregar com F5).
* Testar recálculo dinâmico de validade: alterar a `dataValidade` de um alimento no `localStorage` (`mesaplus_v2_db_v1`) para uma data anterior a hoje, atualizar a página e confirmar `Badge` exibindo `'Vencido'`.
* Editar a quantidade de um alimento disponível para `0` e confirmar atualização automática do status para `'Esgotado'`.
* Excluir um alimento via modal de confirmação, validar atualização imediata da lista, ajuste de página quando excluir o último item de uma página `> 1` e exibição de `EmptyState` ao esvaziar a lista.
* Autenticar como `usuario` ou `ong` e tentar acessar `/app/empresa/alimentos` e `/app/empresa/alimentos/novo`, confirmando redirecionamento pelo `ProtectedRoute`.


3. Aplicar em `docs/STATUS.md` exatamente a atualização definida na Seção 9.

## 9. Atualização do `STATUS.md`

Ao concluir o build e a validação desta fase, o Antigravity deve atualizar `docs/STATUS.md` com:

* **Fase Atual:** Fase 06 — Catálogo, Filtros e Empresas (`docs/planos/06-catalogo-filtros-empresas.md`) — pronta para iniciar
* **Marcar como concluído (`[x]`):**
* Primitivos de UI (`Modal`, `Badge`, `Pagination`, `EmptyState`, `ImageUpload` integrado ao `mediaService` e `Textarea`)
* Hook `usePagination` e schemas `src/schemas/alimentoSchemas.js`
* Camada `alimentosService` (`alimentosMock` com recálculo dinâmico `dataValidade < hoje -> 'vencido'` + `alimentosHttp`)
* Componentes de domínio `AlimentoForm`, `AlimentoCard` e `AlimentoModal` (edição inline via `canEdit` sem reload)
* Páginas `MeusAlimentosEmpresaPage` (`/app/empresa/alimentos`) e `CadastrarAlimentoPage` (`/app/empresa/alimentos/novo`) conectadas ao `router.jsx`


* **Última Entrega:** Concluída a Fase 05 com a gestão completa de alimentos para o perfil `empresa`, incluindo primitivos de UI (`Modal`, `Badge`, `Pagination`, `EmptyState`, `ImageUpload`), `usePagination`, `alimentoSchemas.js`, `alimentosService` (mock com validade dinâmica e HTTP), `AlimentoForm`, `AlimentoCard`, `AlimentoModal` com edição inline reativa e as páginas `/app/empresa/alimentos` e `/app/empresa/alimentos/novo`.
* **Próximos Passos:** Iniciar a Fase 06 (`06-catalogo-filtros-empresas.md`) implementando `empresasService`, `useDebounce`, `CatalogoPage` unificada (`ong` e `usuario`), `FiltrosCatalogo` combináveis, `CarrosselEmpresas`, `EmpresaCard` e `EmpresaModal`.
* **Pendências e Alertas:** Remover pendências relacionadas à gestão de alimentos da empresa, upload legado da Azure e reload pós-edição. Registrar nota para a Fase 06: `usePagination`, `Pagination`, `Modal`, `Badge`, `EmptyState`, `AlimentoCard` e `AlimentoModal` já foram entregues na Fase 05 e devem ser reutilizados/estendidos (não recriados).