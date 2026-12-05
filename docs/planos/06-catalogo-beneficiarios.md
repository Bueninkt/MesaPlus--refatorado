# Plano 06 — Catálogo de Beneficiários, Filtros Combináveis e Empresas Parceiras

## 1. Objetivo

Entregar a experiência completa de descoberta de alimentos e empresas parceiras para os perfis beneficiários (`ong` e `usuario`) em `/app/catalogo` (`CatalogoPage`), unificando as antigas `HomeOng` e `HomeUsuario`. A fase implementa `useDebounce`, `empresasService` (mock + HTTP), `FiltrosCatalogo` combináveis com operador lógico `AND`, `CarrosselEmpresas`, `EmpresaCard`, `EmpresaModal` (com paginação interna de alimentos e painel lateral de detalhe) e exibe por padrão apenas alimentos disponíveis (`apenasDisponiveis: true`), deixando os botões de reservar alimento e favoritar empresa desacoplados e prontos para conexão na Fase 07.

## 2. Pré-requisitos e Estado Esperado

* Fases 01 a 05 concluídas em `src/`: `config/env.js`, `AuthContext`/`useAuth`, `AppLayout`, `ProtectedRoute`, `router.jsx` (com rota `/app/catalogo` restrita a `['ong', 'usuario']`), `mockStorage.js`, `httpClient.js`, `seedData.js` e `catalogoAuxService.js`.
* `alimentosService.js` (`alimentosMock.js` + `alimentosHttp.js`) ativo com recálculo dinâmico de validade (`dataValidade < hoje` → `status: 'vencido'`).
* Primitivos e hooks já criados nas fases anteriores: `Button`, `Input`, `Select`, `Card`, `Modal`, `Badge`, `Pagination`, `EmptyState`, `Spinner`, `usePagination`, `AlimentoCard` e `AlimentoModal`.
* Utilitários e assets locais disponíveis: `src/utils/masks.js` (`maskPhone`, `maskCNPJ`), `src/utils/formatters.js` (`formatDateBR`, `formatPeso`), `src/utils/errors.js` (`AppError`), `src/assets/images/placeholder-avatar.svg` e `src/assets/images/placeholder-alimento.svg`.



## 3. Referências no Legado (Somente Leitura)

* `legacy-src/pagesOng/HomeOng/HomeOng.jsx` e `legacy-src/pagesUsuario/HomeUsuario/HomeUsuario.jsx` — consultar a estrutura da página (filtros, carrossel de empresas, grid de 4 alimentos por página, paginação e abertura de modais); ignorar a duplicação por perfil, classes `home-ong-*`/`home-usuario-*`, endpoints fragmentados (`/filtroCat`, `/filtroData`, `/empresaAlimento`) e URLs hardcoded de `localhost`.


* `legacy-src/components/filtrar.jsx` — consultar as seções de filtro (categoria, empresa, data de validade) e a ação de limpar filtro; **corrigir** a exclusividade mútua do legado adotando combinação via operador `AND` somada à busca textual.


* `legacy-src/components/carrosselEmpresa.jsx` e `legacy-src/components/empresaCard.jsx` — consultar exibição de foto/nome da empresa e disparo do modal ao clicar; ignorar nomes de campo inconsistentes (`nome_empresa`/`foto_empresa`) e imagem externa hardcoded (`image2url.com`).


* `legacy-src/components/modalCarrosselEmpresa.jsx` — consultar exibição de telefone mascarado (`maskPhone`), CNPJ mascarado (`maskCNPJ`), endereço (fallback `"Não informado"`), paginação interna (`ITEMS_PER_PAGE = 2`), painel lateral com `AlimentoModal` em modo `inline={true}` e prop `ocultarFavorito`; ignorar `POST /favoritoUser`, `alert()` e redirects manuais.


* `legacy-src/components/modalAlimento.jsx` — consultar modo visualização (`!canEdit && !isPedidoPage`) com contador de quantidade limitado entre `1` e `alimento.quantidade`; ignorar `POST /pedidoUsuario`, `alert()` e o redirect quebrado `'/MeusAlimentosOng'`.



## 4. Arquivos a Criar ou Alterar em `src/`

* `[CRIAR] src/hooks/useDebounce.js` — hook genérico `useDebounce(value, delay = 300)` para atrasar a atualização do termo de busca textual.


* `[CRIAR] src/services/adapters/mock/empresasMock.js` — adaptador mock (`list`, `getById`) lendo empresas do `mockStorage` sem expor `senha` e lançando `AppError` `404` quando inexistente.


* `[CRIAR] src/services/adapters/http/empresasHttp.js` — adaptador HTTP pronto para Node.js/Render (`GET /empresas` e `GET /empresas/:id`).


* `[CRIAR] src/services/empresasService.js` — facade padrão alternando entre mock e HTTP via `env.useMocks`.


* `[CRIAR] src/components/domain/EmpresaCard/EmpresaCard.jsx` e `EmpresaCard.module.css` — card semântico de empresa (foto com fallback local, nome, endereço resumido e `actionSlot` opcional para a Fase 07).


* `[CRIAR] src/components/domain/CarrosselEmpresas/CarrosselEmpresas.jsx` e `CarrosselEmpresas.module.css` — carrossel horizontal acessível com botões anterior/próximo, scroll suave e estados de loading/vazio.


* `[CRIAR] src/components/domain/EmpresaModal/EmpresaModal.jsx` e `EmpresaModal.module.css` — modal de detalhes da empresa com botão favoritar desacoplado, lista paginada de alimentos (`pageSize = 2`) e painel lateral com `AlimentoModal` inline.


* `[CRIAR] src/components/domain/FiltrosCatalogo/FiltrosCatalogo.jsx` e `FiltrosCatalogo.module.css` — barra/painel de filtros combináveis (`busca`, `categoriaId`, `empresaId`, `dataValidadeAte`) com limpeza individual, contador de filtros ativos e "Limpar filtros".


* `[CRIAR] src/pages/app/CatalogoPage/CatalogoPage.jsx` e `CatalogoPage.module.css` — página unificada `/app/catalogo` conectando `CarrosselEmpresas`, `FiltrosCatalogo`, grid de `AlimentoCard` (`pageSize = 4`), `Pagination`, `EmptyState`, `AlimentoModal` e `EmpresaModal`.


* `[ALTERAR] src/services/adapters/mock/alimentosMock.js` — garantir combinação `AND` completa em `list(filters)` (`categoriaId`, `empresaId`, `dataValidadeAte`, `busca`, `apenasDisponiveis`) e suporte a `apenasDisponiveis` em `listByEmpresa`.


* `[ALTERAR] src/services/adapters/http/alimentosHttp.js` — garantir serialização de todos os query params de `AlimentoFilters` em `list` e `apenasDisponiveis`/`page`/`pageSize` em `listByEmpresa`.


* `[ALTERAR] src/components/domain/AlimentoCard/AlimentoCard.jsx` — garantir suporte ao modo `'catalogo'` exibindo foto (fallback local), nome, empresa, validade formatada, peso, estoque disponível e badges de categoria sem ações de gestão da empresa.


* `[ALTERAR] src/components/domain/AlimentoModal/AlimentoModal.jsx` — adicionar suporte ao modo `inline` (sem backdrop, para uso dentro do `EmpresaModal`) e bloco de reserva desacoplado (`showReserveAction`, `onReserve`, `isReserving`).


* `[ALTERAR] src/router.jsx` — conectar a rota `/app/catalogo` ao componente `CatalogoPage` substituindo o placeholder da Fase 02.



## 5. Contratos de Dados e Serviços (`src/services/`)

Seguir exatamente os contratos definidos em `ARQUITETURA.md`: `Empresa` e `EmpresaSummary` (Seção 5.3), `Categoria` (Seção 5.5), `Alimento` e `AlimentoFilters` (Seção 5.6), `PaginatedResponse` e `AppErrorShape` (Seção 5.9) e padrão Facade + Adapter (Seção 6). Nenhuma nova chave de `localStorage` deve ser criada (usar exclusivamente `mesaplus_v2_db_v1` via `mockStorage.js`).

### 5.1 Assinaturas de Serviços

```js
// src/services/empresasService.js
// GET /empresas?busca=... -> Promise<Empresa[]> (sempre sem campo `senha`, ordenado por nome)
empresasService.list({ busca } = {})
// GET /empresas/:id -> Promise<Empresa> (404 AppError se não encontrada)
empresasService.getById(id)

// src/services/alimentosService.js (garantir suporte completo nos adaptadores mock e http)
// GET /alimentos?categoriaId=&empresaId=&dataValidadeAte=&busca=&apenasDisponiveis=&page=&pageSize=
alimentosService.list({
  categoriaId = null,       // number | null
  empresaId = null,         // number | null
  dataValidadeAte = '',     // 'YYYY-MM-DD' | '' (filtra alimento.dataValidade <= dataValidadeAte)
  busca = '',               // case-insensitive em nome, descricao e empresa.nome
  apenasDisponiveis = true, // true -> status === 'disponivel' && quantidade > 0
  page = 1,
  pageSize = 4,
}) // -> Promise<PaginatedResponse<Alimento>>

// GET /empresas/:id/alimentos?page=&pageSize=&apenasDisponiveis=
alimentosService.listByEmpresa(empresaId, {
  page = 1,
  pageSize = 10,
  apenasDisponiveis = false, // manter default false para não afetar MeusAlimentosEmpresaPage
}) // -> Promise<PaginatedResponse<Alimento>>

```

### 5.2 Contratos de Componentes Preparados para a Fase 07

Para evitar duplicação de lógica na Fase 07 (`pedidosService` e `favoritosService`), os componentes de domínio devem expor callbacks opcionais e receber o estado de ação via props:

```js
// FiltrosCatalogo
// filters: { categoriaId: number | null, empresaId: number | null, dataValidadeAte: string, busca: string }
// onChange: (nextFilters) => void
// onReset: () => void

// EmpresaCard (reutilizado em CarrosselEmpresas e na FavoritosPage da Fase 07)
// { empresa, onSelect, actionSlot }

// EmpresaModal (reutilizado em CatalogoPage e na FavoritosPage da Fase 07)
// {
//   isOpen, empresaId, onClose,
//   ocultarFavorito = false,
//   isFavorited = false,
//   isFavoriting = false,
//   onToggleFavorite,        // (empresa) => Promise<void> | void
//   onReserveAlimento,       // ({ alimento, quantidade }) => Promise<void> | void
//   isReservingAlimento = false,
// }

// AlimentoModal (adições para catálogo e painel lateral do EmpresaModal)
// {
//   ...propsExistentes,
//   inline = false,
//   showReserveAction = false,
//   onReserve,               // ({ alimento, quantidade }) => Promise<void> | void
//   isReserving = false,
// }

```

* **Fallback desacoplado na Fase 06:**
* Em `AlimentoModal`: quando `showReserveAction` for `true` e o item estiver disponível (`status === 'disponivel' && quantidade > 0`), exibir o seletor de quantidade (`1` até `alimento.quantidade`) e o botão **"Reservar alimento"**. Se `onReserve` for fornecido, executa `onReserve({ alimento, quantidade })`; se omitido, exibe `toast.info('A reserva de alimentos será ativada na próxima etapa.')`.
* Em `EmpresaModal`: quando `!ocultarFavorito`, exibir o botão **"Favoritar empresa"** (ou **"Favoritada"** se `isFavorited`). Se `onToggleFavorite` for fornecido, executa `onToggleFavorite(empresa)`; se omitido, exibe `toast.info('Os favoritos serão ativados na próxima etapa.')`. Repassar `onReserveAlimento` e `isReservingAlimento` para o `<AlimentoModal inline showReserveAction/>` no painel lateral.



## 6. Regras de Negócio e Fluxos por Perfil

* **Público / Auth:** `/app/catalogo` é protegida por `ProtectedRoute`; visitantes sem sessão são redirecionados para `/login`.


* **Empresa:** não possui acesso a `/app/catalogo` (`allowedRoles={['ong', 'usuario']}`); acesso direto redireciona para `/app/empresa/alimentos`. A listagem de `MeusAlimentosEmpresaPage` (Fase 05) continua exibindo itens esgotados/vencidos porque `listByEmpresa` mantém `apenasDisponiveis = false` por padrão.


* **ONG e Usuário (fluxo unificado em `CatalogoPage`):**
* **Carregamento inicial:** busca empresas parceiras (`empresasService.list()`) para o `CarrosselEmpresas` e alimentos disponíveis (`alimentosService.list({ ...filtros, apenasDisponiveis: true, page, pageSize: 4 })`).


* **Disponibilidade padrão:** `apenasDisponiveis: true` é sempre aplicado no catálogo e no `EmpresaModal`, garantindo que itens `'vencido'` (recalculados dinamicamente contra a data local `YYYY-MM-DD`), `'esgotado'` (`quantidade === 0`) e `'inativo'` nunca apareçam aos beneficiários.


* **Combinação de filtros (`AND`):** o usuário pode preencher simultaneamente busca textual (debounced em `300ms` via `useDebounce`), categoria (via `catalogoAuxService.listCategorias`), empresa (via `empresasService.list`) e data limite de validade (`dataValidadeAte`). Toda alteração de filtro reseta `page` para `1`. Limpar um filtro individual mantém os demais ativos; **"Limpar filtros"** reseta todos os critérios.


* **Inspeção de empresa (`EmpresaModal`):** clicar em um `EmpresaCard` no carrossel abre o `EmpresaModal`, carrega detalhes via `empresasService.getById(empresaId)` e alimentos disponíveis via `alimentosService.listByEmpresa(empresaId, { page, pageSize: 2, apenasDisponiveis: true })`. Ao trocar de empresa ou fechar o modal, reseta `page = 1` e limpa `selectedAlimento`. Clicar em um `AlimentoCard` dentro do modal expande o layout e abre `<AlimentoModal inline showReserveAction/>` no painel lateral (com ação para fechar apenas o detalhe lateral).


* **Inspeção de alimento no grid:** clicar em um `AlimentoCard` na `CatalogoPage` abre `<AlimentoModal showReserveAction/>` em overlay, buscando os dados atualizados por `alimentosService.getById(id)`.


* **Estados de feedback:** exibir `Spinner` durante carregamentos, `EmptyState` com botão rápido de limpar filtros quando nenhum alimento corresponder à busca/filtros e `toast.error` em falhas reais de serviço (sem mascarar erros como lista vazia).





## 7. Restrições (NÃO FAZER)

* Não editar ou importar arquivos de `legacy-src/`.
* Não acoplar mocks ou `seedData.js` diretamente nos componentes React.


* Não criar `pedidosService` nem `favoritosService` nesta fase (escopo exclusivo da Fase 07).


* Não duplicar páginas, rotas ou CSS entre `ong` e `usuario`.


* Não reproduzir a exclusividade mútua de filtros do legado (`filtrar.jsx`).


* Não usar `alert()`, `confirm()` ou `window.location.reload()`.


* Não incluir qualquer referência a Azure ou URLs externas hardcoded (`image2url.com`).


* Não aplicar refinamento visual definitivo ou paleta final fora dos tokens neutros de `src/styles/tokens.css` (reservado à Fase 09).



## 8. Critérios de Pronto e Validação no Antigravity

1. `npm run build` concluído sem erros e sem problemas de case-sensitivity nos imports.


2. Validar no navegador (`npm run dev`):
* Autenticar como `usuario` e como `ong`: ambos caem em `/app/catalogo` e visualizam `CarrosselEmpresas`, `FiltrosCatalogo`, grid de alimentos (`4` por página) e `Pagination`.


* Confirmar que alimentos com `dataValidade` passada ou `quantidade === 0` não aparecem em `/app/catalogo` nem no `EmpresaModal`, enquanto permanecem visíveis em `/app/empresa/alimentos` no perfil `empresa`.


* Combinar filtros com `AND` (ex.: `categoriaId` + `empresaId` + `dataValidadeAte` + `busca`), verificar o debounce (~300ms), o reset automático para página `1`, a limpeza individual de filtros, o `EmptyState` quando sem resultados e o botão "Limpar filtros".
* Clicar em uma empresa no `CarrosselEmpresas`: verificar abertura do `EmpresaModal` com telefone/CNPJ mascarados, paginação interna (`2` itens por página), clique em alimento abrindo o `AlimentoModal` inline no painel lateral e clique em **"Favoritar empresa"** / **"Reservar alimento"** exibindo o toast informativo sem erros no console.


* Clicar em um `AlimentoCard` no catálogo: validar abertura do `AlimentoModal`, limites do seletor de quantidade (`1..alimento.quantidade`) e fechamento limpo.
* Autenticar como `empresa` e acessar `/app/catalogo` manualmente: confirmar redirecionamento para `/app/empresa/alimentos`.




3. Aplicar em `docs/STATUS.md` exatamente a atualização definida na Seção 9.

## 9. Atualização do `STATUS.md`

Ao concluir o build e a validação desta fase, o Antigravity deve atualizar `docs/STATUS.md` com:

* **Fase Atual:** Fase 07 — Pedidos e Favoritos (`docs/planos/07-pedidos-e-favoritos.md`) — pronta para iniciar.


* **Marcar como concluído (`[x]`):**
* `useDebounce` em `src/hooks/useDebounce.js`.
* `empresasService` (`empresasMock` + `empresasHttp`).
* `FiltrosCatalogo` combináveis com operador `AND` (`categoriaId`, `empresaId`, `dataValidadeAte` e `busca`).
* `CarrosselEmpresas`, `EmpresaCard` e `EmpresaModal` (com paginação interna de alimentos e painel lateral `AlimentoModal` inline).
* `CatalogoPage` (`/app/catalogo`) unificada para `ong` e `usuario` com `apenasDisponiveis: true` por padrão.
* Pontos de extensão desacoplados para reserva (`AlimentoModal`) e favoritos (`EmpresaModal`) preparados para a Fase 07.


* **Última Entrega:** Implementados `useDebounce`, `empresasService` (mock/HTTP), `FiltrosCatalogo` combináveis (`AND`), `CarrosselEmpresas`, `EmpresaCard`, `EmpresaModal` (com paginação interna de alimentos e detalhe lateral inline) e `CatalogoPage` unificada para `ong` e `usuario` com `apenasDisponiveis: true` por padrão. `AlimentoModal` e `EmpresaModal` receberam callbacks desacoplados de reserva e favoritar prontos para a Fase 07.
* **Próximos Passos:** Fase 07 (`docs/planos/07-pedidos-e-favoritos.md`) — implementar `pedidosService` e `favoritosService`, conectar os handlers de reserva (com decremento/estorno de estoque) e favoritos no catálogo/modais e construir `MeusPedidosPage` e `FavoritosPage`.


* **Pendências e Alertas:** Remover pendências referentes ao catálogo de beneficiários, filtros combináveis e modal de empresas; manter registrado que os botões **"Reservar alimento"** e **"Favoritar empresa"** operam com feedback informativo temporário até a conexão dos serviços na Fase 07.