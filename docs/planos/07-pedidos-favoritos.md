# Plano 07 — Pedidos e Favoritos

## 1. Objetivo
Implementar a camada de serviços e fluxos completos de **reservas de alimentos (`pedidosService`)** e **empresas favoritas (`favoritosService`)** nos adaptadores `mock` e `http`, integrando a reserva com controle estrito de estoque no `AlimentoModal`, a ação de favoritar no `EmpresaModal` e as páginas unificadas `MeusPedidosPage` (`/app/pedidos`) e `FavoritosPage` (`/app/favoritos`) para os perfis `ong` e `usuario`.

## 2. Pré-requisitos e Estado Esperado
* Infraestrutura base (Fases 01–04) consolidada em `src/`: `mockStorage.js`, `httpClient.js`, `AppError` (`src/utils/errors.js`), `formatters.js`, `masks.js`, `AuthContext` + `useAuth`, `ProtectedRoute`, `AppLayout`, `sonner` configurado em `App.jsx` e primitivos em `src/components/ui/` (`Button`, `Card`, `Modal`, `Badge`, `Pagination`, `EmptyState`, `Spinner`).
* Gestão de alimentos (Fase 05) concluída: `alimentosService` (`alimentosMock.js` com recálculo dinâmico `dataValidade < hoje → 'vencido'`) e `AlimentoModal` com suporte a `canEdit`.
* Catálogo e empresas (Fase 06) concluídos: `empresasService`, `usePagination`, `CatalogoPage` (`apenasDisponiveis: true`), `AlimentoCard`, `EmpresaCard` e `EmpresaModal` (com abertura lateral do `AlimentoModal` em modo `inline`).
* Rotas `/app/pedidos` e `/app/favoritos` já declaradas em `src/router.jsx` dentro de `AppLayout` e protegidas por `ProtectedRoute` para `['ong', 'usuario']`.

## 3. Referências no Legado (Somente Leitura)
* `legacy-src/components/modalAlimento/modalAlimento.jsx` — Consultar controles de quantidade (`-`/`+` entre `1` e estoque disponível) e ação de reserva; **corrigir** o redirect quebrado `'/MeusAlimentosOng'` unificando para `'/app/pedidos'`, remover `alert()` nativo (usar `sonner`), não ler `localStorage` direto (usar `useAuth()`) e aplicar validação/decremento real de estoque.

* `legacy-src/components/modalCarrosselEmpresa/modalCarrosselEmpresa.jsx` — Consultar prop `ocultarFavorito`, estado `isFavorited` e abertura lateral do alimento; **corrigir** `alert()` nativo, tratar duplicidade (`ALREADY_FAVORITED`) e manter `ocultarFavorito={true}` quando aberto a partir de favoritos.

* `legacy-src/pagesOng/MeusAlimentosOng/meusAlimentosOng.jsx` e `legacy-src/pagesUsuario/MeusAlimentosUsuario/meusAlimentosUsuario.jsx` — Consultar paginação (`ITEMS_PER_PAGE = 4`), ajuste de página após cancelamento e abertura do modal com `isPedidoPage={true}`; **ignorar** duplicação entre perfis, remover prop inválida `auto` e **corrigir** o bug que mascara erros de requisição como estado vazio.

* `legacy-src/pagesOng/FavoritosOng/favoritosOng.jsx` e `legacy-src/pagesUsuario/FavoritosUsuario/favoritosUsuario.jsx` — Consultar paginação (`ITEMS_PER_PAGE = 6`), remoção de favorito com ajuste de página e `<EmpresaModal ocultarFavorito="{true}"/>`; **ignorar** duplicação entre perfis, checagens manuais de `localStorage` e `alert()` nativo.

## 4. Arquivos a Criar ou Alterar em `src/`

* `[CRIAR] src/services/adapters/mock/pedidosMock.js` — Persistência mockada de reservas no `mockStorage` com regra estrita de decremento/esgotamento na criação e estorno/reabertura no cancelamento.
* `[CRIAR] src/services/adapters/http/pedidosHttp.js` — Adaptador HTTP via `httpClient` para `GET /pedidos`, `POST /pedidos` e `DELETE /pedidos/:id`.
* `[CRIAR] src/services/pedidosService.js` — Facade alternando `pedidosMock` e `pedidosHttp` via `env.useMocks`.
* `[CRIAR] src/services/adapters/mock/favoritosMock.js` — Persistência mockada de favoritos no `mockStorage` com unicidade por `(solicitanteTipo, solicitanteId, empresaId)` e hidratação segura de `Empresa`.
* `[CRIAR] src/services/adapters/http/favoritosHttp.js` — Adaptador HTTP via `httpClient` para `GET /favoritos`, `POST /favoritos` e `DELETE /favoritos/:id`.
* `[CRIAR] src/services/favoritosService.js` — Facade alternando `favoritosMock` e `favoritosHttp` via `env.useMocks`.
* `[ALTERAR] src/mocks/seedData.js` — Garantir arrays iniciais `pedidos` e `favoritos` compatíveis com os contratos das Seções 5.7 e 5.8 de `ARQUITETURA.md` (incluindo exemplos iniciais para `usuario` e `ong` coerentes com os estoques seed).
* `[ALTERAR] src/components/domain/AlimentoModal/AlimentoModal.jsx` — Integrar seletor de quantidade e reserva via `pedidosService.create` (modo catálogo/empresa), callback `onReserveSuccess`, toast Sonner e modo leitura de pedido (`isPedidoPage={true}` com metadados da reserva).
* `[ALTERAR] src/components/domain/AlimentoCard/AlimentoCard.jsx` — Suportar exibição em contexto de pedido (quantidade reservada, badge de status `'Reservado'`, botão de cancelar reserva com `stopPropagation` e clique para detalhamento).
* `[ALTERAR] src/components/domain/EmpresaModal/EmpresaModal.jsx` — Integrar verificação inicial e ação de favoritar via `favoritosService`, respeitar `ocultarFavorito` e perfil `empresa`, e repassar `onReserveSuccess` ao `AlimentoModal` inline.
* `[ALTERAR] src/components/domain/EmpresaCard/EmpresaCard.jsx` — Suportar ação de remover favorito (com `stopPropagation`) quando usado na listagem de favoritos.
* `[ALTERAR] src/pages/app/CatalogoPage/CatalogoPage.jsx` — Conectar `onReserveSuccess` no `AlimentoModal` e `EmpresaModal` para revalidar a listagem de alimentos disponíveis em tempo real.
* `[CRIAR/ALTERAR] src/pages/app/MeusPedidosPage/MeusPedidosPage.jsx` e `MeusPedidosPage.module.css` — Implementar tela unificada de reservas ativas (`pageSize = 4`), cancelamento com confirmação controlada, ajuste de página e distinção entre erro e `EmptyState`.
* `[CRIAR/ALTERAR] src/pages/app/FavoritosPage/FavoritosPage.jsx` e `FavoritosPage.module.css` — Implementar tela unificada de empresas favoritas (`pageSize = 6`), remoção com ajuste de página, abertura de `EmpresaModal` com `ocultarFavorito={true}` e distinção entre erro e `EmptyState`.
* `[ALTERAR] src/router.jsx` — Garantir que `/app/pedidos` e `/app/favoritos` apontem para `MeusPedidosPage` e `FavoritosPage` reais (removendo placeholders da Fase 02).

## 5. Contratos de Dados e Serviços (`src/services/`)

Seguir integralmente os contratos `Alimento` (Seção 5.6), `Pedido` (Seção 5.7), `Favorito` (Seção 5.8), `PaginatedResponse` / `AppErrorShape` (Seção 5.9) e o padrão Facade + Adapter com `mesaplus_v2_db_v1` / `mesaplus_v2_session` (Seção 6) de `ARQUITETURA.md`.

### 5.1 Assinaturas e Endpoints — `pedidosService`

```js
pedidosService.list({ page = 1, pageSize = 4, incluirCancelados = false } = {})
// HTTP: GET /pedidos?page=1&pageSize=4&incluirCancelados=false -> Promise<PaginatedResponse<Pedido>>

pedidosService.create({ alimentoId, quantidade })
// HTTP: POST /pedidos { alimentoId, quantidade } -> Promise<Pedido>

pedidosService.cancel(pedidoId)
// HTTP: DELETE /pedidos/:id -> Promise<{ pedido: Pedido, alimentoAtualizado: { id: number, quantidade: number, status: AlimentoStatus } }>

```

**Regras obrigatórias de consistência em `pedidosMock.js`:**

* **Sessão e autorização:** ler sessão ativa em `mesaplus_v2_session`; ausência lança `AppError('UNAUTHORIZED', 401)`; perfil `'empresa'` lança `AppError('FORBIDDEN', 403, 'Empresas não podem realizar reservas.')`.
* **Helper de data local:** comparar `alimento.dataValidade < hojeLocal` usando data civil local (`YYYY-MM-DD`, mesma regra de `alimentosMock.js`) — nunca `toISOString().slice(0, 10)` para evitar desvio de fuso horário.
* **Criação (`create`):**
1. Validar `Number.isInteger(quantidade) && quantidade >= 1` (`VALIDATION_ERROR`, `422`).
2. Localizar alimento em `db.alimentos` (`NOT_FOUND`, `404`); recalcular validade dinâmica antes de checar disponibilidade (`dataValidade < hojeLocal && status !== 'inativo'` → `'vencido'`).
3. Exigir `alimento.status === 'disponivel'` e `alimento.quantidade > 0`; caso contrário lançar `AppError('OUT_OF_STOCK', 409, 'Este alimento não está mais disponível para reserva.')`.
4. Exigir `quantidade <= alimento.quantidade`; caso contrário lançar `AppError('OUT_OF_STOCK', 409, 'Quantidade solicitada excede o estoque disponível.')`.
5. **Atualização atômica antes de `writeDb`:** decrementar `alimento.quantidade -= quantidade`; se `alimento.quantidade === 0`, definir `alimento.status = 'esgotado'`; criar registro em `db.pedidos` com `status: 'reservado'`, `solicitanteTipo: user.tipo`, `solicitanteId: user.id`, `empresaId: alimento.empresaId`, `createdAt` e `updatedAt`.
6. Retornar o `Pedido` hidratado com `alimento` completo (`empresa` sem `senha`, `tipoPeso`, `categorias`).
   
* **Cancelamento (`cancel`):**
1. Validar sessão (`ong` ou `usuario`) e propriedade (`pedido.solicitanteTipo === user.tipo && pedido.solicitanteId === user.id`; caso contrário `FORBIDDEN`, `403`).
2. Se o pedido não existir → `NOT_FOUND` (`404`); se `pedido.status === 'cancelado'` → `AppError('CONFLICT', 409, 'Este pedido já foi cancelado.')` (impede estorno duplicado).
3. **Atualização atômica antes de `writeDb`:** marcar `pedido.status = 'cancelado'` e atualizar `pedido.updatedAt`; localizar `alimento` e somar `alimento.quantidade += pedido.quantidade`.
4. **Reabertura condicional de status:** se `alimento.status !== 'inativo'`, definir `alimento.status = alimento.dataValidade < hojeLocal ? 'vencido' : 'disponivel'`.
* **Listagem (`list`):** filtrar estritamente por `(solicitanteTipo, solicitanteId)` da sessão ativa; quando `incluirCancelados === false`, retornar apenas pedidos com `status === 'reservado'`, ordenados por `createdAt` decrescente e hidratados com o `Alimento` atualizado.

### 5.2 Assinaturas e Endpoints — `favoritosService`
```js
favoritosService.list({ page = 1, pageSize = 6 } = {})
// HTTP: GET /favoritos?page=1&pageSize=6 -> Promise<PaginatedResponse<Favorito>>

favoritosService.add({ empresaId })
// HTTP: POST /favoritos { empresaId } -> Promise<Favorito>

favoritosService.remove(favoritoId)
// HTTP: DELETE /favoritos/:id -> Promise<{ removed: boolean, id: number }>

favoritosService.check(empresaId)
// HTTP: GET /favoritos?empresaId=:empresaId (ou mapeamento sobre resposta) -> Promise<{ favorited: boolean, favoritoId: number | null }>

```
**Regras obrigatórias em `favoritosMock.js`:**
* Exigir sessão de `ong` ou `usuario` (`UNAUTHORIZED` `401` / `FORBIDDEN` `403` para `empresa`).
* Em `add({ empresaId })`: validar existência da empresa em `db.empresas` (`NOT_FOUND`, `404`); verificar unicidade do par `(solicitanteTipo, solicitanteId, empresaId)` e, em caso de duplicidade, lançar `AppError({ code: 'ALREADY_FAVORITED', status: 409, message: 'Esta empresa já está nos seus favoritos.' })`.
* Em `list()`: filtrar por `(solicitanteTipo, solicitanteId)`, ordenar por `createdAt` decrescente, hidratar `empresa` **sanitizada (sem campo `senha`)** e paginar no padrão `PaginatedResponse<Favorito>`.
* Em `remove(favoritoId)`: validar existência (`404`) e propriedade da conta autenticada (`403`) antes de remover o vínculo.

## 6. Regras de Negócio e Fluxos por Perfil

* **Público / Auth:** acesso direto a `/app/pedidos` ou `/app/favoritos` sem sessão ativa redireciona para `/login` via `ProtectedRoute`.
* **Empresa:**
* Não acessa `/app/pedidos` nem `/app/favoritos` (redirecionada para `/app/empresa/alimentos`).
* No `AlimentoModal` com `canEdit={true}`, nunca renderiza controles de reserva; no `EmpresaModal`, nunca renderiza botão de favoritar.
* Em `/app/empresa/alimentos`, enxerga automaticamente a redução de estoque (`esgotado` ao zerar) e o estorno após cancelamentos feitos por beneficiários.
* **ONG e Usuário (fluxos 100% unificados via `useAuth()`):**
* **Reserva no `AlimentoModal`:** quando `!canEdit && !isPedidoPage`, exibe controles `-` / quantidade / `+` limitados a `[1, alimento.quantidade]` e botão **Reservar alimento** (desabilitado se `alimento.status !== 'disponivel'`, `alimento.quantidade <= 0` ou durante envio). No sucesso, chama `onReserveSuccess?.(pedido)`, exibe `toast.success('Reserva realizada com sucesso!')` e navega para `/app/pedidos`. Em erro (`OUT_OF_STOCK`, etc.), exibe `toast.error(err.message)` e mantém o usuário orientado.
* **Meus Pedidos (`/app/pedidos`):** renderiza reservas `'reservado'` paginadas (`pageSize = 4`). Cada `AlimentoCard` exibe a `pedido.quantidade` reservada, empresa doadora, validade, badge `'Reservado'` e botão **Cancelar reserva**. A confirmação de cancelamento deve ser controlada via UI (modal ou confirmação inline, sem `window.confirm`), chamando `pedidosService.cancel(pedido.id)`, exibindo `toast.success('Reserva cancelada e estoque estornado.')` e ajustando a página atual caso a última página fique vazia. Clicar no card abre `AlimentoModal` com `isPedidoPage={true}` exibindo detalhes do alimento e quantidade/data do pedido.
* **Favoritar no `EmpresaModal`:** quando `!ocultarFavorito` e perfil beneficiário, consulta `favoritosService.check(empresaId)` ao abrir. Se ainda não favoritada, o botão **Favoritar** chama `favoritosService.add({ empresaId })`, muda o estado visual para favoritada e exibe `toast.success('Empresa adicionada aos favoritos!')`. Caso retorne `ALREADY_FAVORITED` (`409`), sincroniza o estado visual para favoritada e exibe `toast.info(err.message)`. Se o usuário reservar um alimento no painel lateral inline do `EmpresaModal`, a lista interna de alimentos da empresa deve refletir o novo estoque (ou navegar para `/app/pedidos`).
* **Favoritos (`/app/favoritos`):** renderiza empresas favoritas paginadas (`pageSize = 6`). Cada `EmpresaCard` abre o `EmpresaModal` com `ocultarFavorito={true}` e oferece botão **Remover** chamando `favoritosService.remove(favorito.id)`, com toast de feedback e ajuste seguro de página ao esvaziar a última página.
* **Erros vs. Estado Vazio:** tanto em `MeusPedidosPage` quanto em `FavoritosPage`, erros de serviço renderizam mensagem de erro com botão **Tentar novamente** — nunca substituem erro por `EmptyState`.

## 7. Restrições (NÃO FAZER)
* Não editar ou importar arquivos de `legacy-src/`.
* Não acoplar mocks ou chamadas diretas ao `localStorage` nos componentes React (toda leitura/escrita passa exclusivamente por `pedidosService` e `favoritosService`).
* Não criar páginas ou serviços duplicados para `ong` e `usuario`.
* Não usar `window.alert()`, `window.confirm()` ou `window.location.reload()`.
* Não retornar o campo `senha` nos objetos `Empresa` hidratados em `Favorito` ou `Alimento`.
* Não implementar ainda `MeuPerfilPage` ou `SobreNosPage` (escopo da Fase 08) nem aplicar estilização final de Design System (escopo da Fase 09).
* Zero referências a Azure ou URLs hardcoded de ambiente local.

## 8. Critérios de Pronto e Validação no Antigravity
1. `npm run build` concluído sem erros ou warnings bloqueantes.
2. Validação manual no navegador rodando `npm run dev`:
* **Fluxo de reserva e decremento:** logar como `usuario`, abrir um alimento no catálogo, reservar quantidade parcial e validar redirecionamento para `/app/pedidos`, exibição da quantidade reservada e redução exata do estoque no catálogo.
* **Regra de esgotamento:** reservar a quantidade restante até `quantidade === 0`; validar que o alimento deixa de aparecer no catálogo (`apenasDisponiveis: true`) e aparece com status `'esgotado'` ao logar como a `empresa` dona em `/app/empresa/alimentos`.
* **Regra de cancelamento e estorno:** cancelar a reserva em `/app/pedidos`; validar remoção da lista ativa, ajuste de paginação se aplicável, estorno da quantidade e reabertura do alimento para `'disponivel'` no catálogo (e confirmar no código/teste que alimento com `dataValidade < hoje` estorna a quantidade mas permanece `'vencido'`).
* **Fluxo de favoritos e duplicidade:** abrir `EmpresaModal` no catálogo, favoritar a empresa, validar feedback visual e tratamento de duplicidade (`ALREADY_FAVORITED`); acessar `/app/favoritos`, abrir o `EmpresaModal` validando que o botão de favoritar fica oculto (`ocultarFavorito={true}`) e remover o favorito validando o ajuste de página e `EmptyState` ao zerar.
* **Isolamento entre contas e perfis:** logar como `ong` e confirmar que os pedidos e favoritos do `usuario` não aparecem; repetir reserva e favorito como `ong`; logar como `empresa` e confirmar bloqueio em `/app/pedidos` e `/app/favoritos`.


3. Aplicar em `docs/STATUS.md` exatamente a atualização definida na Seção 9.

## 9. Atualização do `STATUS.md`

Ao concluir o build e a validação desta fase, o Antigravity deve atualizar `docs/STATUS.md` com:

* **Fase Atual:** `Fase 08 — Perfil Unificado e Sobre Nós (08-perfil-unificado-sobre-nos.md)` — pronta para iniciar.


* **Marcar como concluído (`[x]`):**
* `pedidosService` (mock + http) com decremento/esgotamento atômico na criação (`'reservado'`) e estorno/reabertura condicional no cancelamento (`'cancelado'`)
* `favoritosService` (mock + http) com prevenção de duplicidade (`ALREADY_FAVORITED`) e isolamento por conta
* Integração de reserva no `AlimentoModal` e ação de favoritar no `EmpresaModal`
* Páginas unificadas `MeusPedidosPage` (`/app/pedidos`) e `FavoritosPage` (`/app/favoritos`) para `ong` e `usuario`

* **Última Entrega:** Implementados `pedidosService` e `favoritosService` (adaptadores `mock` e `http`), integradas as ações de reserva com controle estrito de estoque no `AlimentoModal` e de favoritar no `EmpresaModal`, e entregues as páginas unificadas `MeusPedidosPage` (`/app/pedidos`) e `FavoritosPage` (`/app/favoritos`) com paginação ajustável pós-remoção e tratamento explícito de erros.

* **Próximos Passos:** Iniciar a **Fase 08 (`08-perfil-unificado-sobre-nos.md`)** para implementar `perfilService`, `perfilSchemas.js`, `MeuPerfilPage` (dados cadastrais unificados para os 3 perfis com foto via `mediaService` e atalho para troca de senha) e `SobreNosPage` autenticada.

* **Pendências e Alertas:** Remover pendências relacionadas a placeholders de `/app/pedidos` e `/app/favoritos`; manter registradas apenas as fases pendentes (`08` a `10`) e eventuais alertas observados na validação.