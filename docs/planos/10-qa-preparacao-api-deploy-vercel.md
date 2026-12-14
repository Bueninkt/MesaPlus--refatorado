# Plano 10 — QA, Preparação para API e Deploy na Vercel

## 1. Objetivo

Fechar o ciclo do front-end **MesaPlus v2** realizando auditoria técnica completa da camada HTTP (`src/services/httpClient.js` e `src/services/adapters/http/*`) com resiliência ao *cold start* do Render, validação de imports *case-sensitive* para build em Linux, higiene de logs/código morto, validação de QA ponta a ponta nos três perfis (`empresa`, `ong`, `usuario`), consolidação do contrato definitivo de back-end em `docs/CONTRATO_API.md` (Node.js no Render + MySQL no TiDB Cloud + Cloudinary) e entrega do guia de publicação e virada de produção (`VITE_USE_MOCKS=false`) em `docs/DEPLOY_VERCEL.md`.

## 2. Pré-requisitos e Estado Esperado

* Fases 00 a 09 concluídas em `src/`, incluindo camada de serviços (mock + stubs HTTP), autenticação/guards, cadastros, gestão de alimentos da empresa, catálogo com filtros combináveis, pedidos/favoritos, perfil unificado, `SobreNosPage` e Design System Bevel Light + Esmeralda MesaPlus responsivo (`375px` a `1440px`).
* Arquivos de infraestrutura na raiz presentes: `vercel.json`, `.env.example`, `.gitignore`, `docs/ARQUITETURA.md` (v1.1), `docs/MESAPLUS_SPEC.md` e `docs/STATUS.md`.
* Pasta `legacy-src/` isolada e não importada em nenhum arquivo de `src/`.
* `npm run build` funcional antes das alterações desta fase.



## 3. Referências no Legado (Somente Leitura)

* `docs/MESAPLUS_SPEC.md` (Seção 8.3 — Bugs, Hardcoded e Pendências) — usar exclusivamente como checklist negativo na auditoria para garantir zero regressão em `src/`:
* Sem imports com divergência de maiúsculas/minúsculas que quebram no Linux/Vercel (ex.: `HomeOng` vs `homeOng`, `Lading` vs `Landing`).
* Sem URLs `http://localhost:8080/v1/mesa-plus` hardcoded fora de `src/config/env.js`.
* Sem URLs externas hardcoded (`image2url.com`), sem `alert()`/`window.location.reload()` e sem qualquer referência a armazenamento legado.
* Sem envio de `senha: ""` em `PUT` de perfil e sem exposição de hash de senha na sessão.
* Sem rotas quebradas por case-sensitivity (ex.: `/MeusAlimentosOng` substituído por `/app/pedidos`).





## 4. Arquivos a Criar ou Alterar em `src/`

* `[ALTERAR] .env.example` — adicionar `VITE_API_TIMEOUT_MS=60000` e documentar configuração local vs. produção (Vercel → Render).
* `[ALTERAR] vercel.json` — validar rewrite SPA para `/index.html`, headers de segurança (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) e cache imutável para `/assets/(.*)`.
* `[ALTERAR] package.json` — remover dependências órfãs não usadas em `src/` (ex.: `axios`, se ainda constar) e confirmar scripts `lint`, `build` e `preview`.
* `[ALTERAR] src/config/env.js` — expor `apiTimeoutMs` (`Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 60000)`), validar fallback seguro e normalizar `apiUrl` sem barra final.


* `[ALTERAR] src/services/httpClient.js` — adicionar timeout via `AbortController` (tolerante a *cold start* do Render), tratamento de `204 No Content`, upload `FormData` sem forçar `Content-Type`, conversão de `AbortError`/`TypeError` em `AppError` (`TIMEOUT` / `NETWORK_ERROR`) e proteção contra loop de logout em `401` durante login.
* `[ALTERAR] src/services/adapters/http/authHttp.js` — auditar paridade com `authMock.js` (`login`, `logout`, `register`, `requestPasswordReset`, `verifyResetCode`, `resetPassword` híbrido).


* `[ALTERAR] src/services/adapters/http/perfilHttp.js` — auditar mapeamento de rotas por `tipo` (`usuarios`, `empresas`, `ongs`), bloqueio explícito de campo `senha` no payload e retorno compatível com `AuthContext.updateUser`.


* `[ALTERAR] src/services/adapters/http/alimentosHttp.js` — auditar serialização limpa de `AlimentoFilters` (omitir chaves vazias/`null`/`undefined`), `listByEmpresa`, `create`, `update` e `remove`.


* `[ALTERAR] src/services/adapters/http/empresasHttp.js` — auditar `list` e `getById` em paridade com `empresasMock.js`.


* `[ALTERAR] src/services/adapters/http/pedidosHttp.js` — auditar `list`, `create({ alimentoId, quantidade })` e `cancel(id)` (`DELETE /pedidos/:id`).


* `[ALTERAR] src/services/adapters/http/favoritosHttp.js` — auditar `list`, `add({ empresaId })` e `remove(id)`.


* `[ALTERAR] src/services/adapters/http/catalogoAuxHttp.js` — auditar `listCategorias` (`GET /categorias`) e `listTiposPeso` (`GET /tipos-peso`).


* `[ALTERAR] src/services/adapters/http/mediaHttp.js` — auditar `uploadImage(file, folder)` (`FormData`, timeout estendido `90000ms`) e `deleteImage(publicId)` via query string `DELETE /uploads/imagem?publicId=...`.


* `[ALTERAR] src/**` *(apenas se a auditoria detectar problemas)* — corrigir imports com case divergente, remover `console.log`/`console.debug` residuais, código morto e warnings de lint.
* `[CRIAR] docs/CONTRATO_API.md` — especificação definitiva de handoff para o back-end Node.js (Render) + MySQL (TiDB Cloud) + Cloudinary.
* `[CRIAR] docs/DEPLOY_VERCEL.md` — passo a passo de deploy na Vercel (modo mock e guia de virada `VITE_USE_MOCKS=false` + rollback).

## 5. Contratos de Dados e Serviços (`src/services/`)

Seguir integralmente os contratos das **Seções 5 e 6 de `docs/ARQUITETURA.md**` sem alterar os DTOs consumidos pelos componentes.

### 5.1 Endurecimento de `src/services/httpClient.js`

Garantir a assinatura unificada de requisição com suporte a *cold start* do Render (instâncias gratuitas/starter podem levar 30–50s para acordar):

```js
/**
 * request(path, options)
 * @param {string} path - Caminho relativo ao env.apiUrl (ex: '/alimentos')
 * @param {{
 *   method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
 *   query?: Record<string, string | number | boolean | null | undefined>,
 *   body?: Object | FormData,
 *   headers?: Record<string, string>,
 *   timeoutMs?: number,          // Default: env.apiTimeoutMs (60000ms); upload: 90000ms
 *   skipAuth?: boolean,          // True em login, cadastro e envio/validação de código
 *   skipUnauthorizedEvent?: boolean
 * }} [options]
 */

```

* **Serialização de query:** ignorar `undefined`, `null` e `''`; usar `URLSearchParams`.
* **Headers automáticos:** anexar `Authorization: Bearer <token>` quando `!skipAuth` e existir sessão em `mesaplus_v2_session`; definir `Content-Type: application/json` **somente** quando `body` existir e `!(body instanceof FormData)`.
* **Tratamento de resposta e erros (`AppError`):**
* `res.status === 204` ou corpo vazio → retornar `null`.
* `!res.ok`: extrair `{ code, message, fieldErrors }` do JSON de erro; se `res.status === 401` e `!skipUnauthorizedEvent` e havia token enviado, disparar evento de sessão expirada para o `AuthContext`.
* `AbortError` → `new AppError({ code: 'TIMEOUT', status: 408, message: 'O servidor demorou para responder. Se ele estiver iniciando, aguarde alguns segundos e tente novamente.' })`.
* Falha de rede/CORS (`TypeError`) → `new AppError({ code: 'NETWORK_ERROR', status: 0, message: 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.' })`.



### 5.2 Matriz de Auditoria: Facades vs. `adapters/http/*`

Confirmar paridade exata de métodos, parâmetros e retorno entre `adapters/mock/*` e `adapters/http/*` para os 8 serviços:

| Facade (`src/services/`) | Adapter HTTP | Endpoints Alvo (`${VITE_API_URL}`) |
| --- | --- | --- |
| `authService.js` | `authHttp.js` | `POST /auth/login`, `POST /auth/logout`, `POST /usuarios|/empresas|/ongs`, `POST /auth/recuperar-senha/enviar-codigo`, `POST /auth/recuperar-senha/validar-codigo`, `PUT /auth/recuperar-senha/redefinir` |
| `perfilService.js` | `perfilHttp.js` | `GET /usuarios/:id|/empresas/:id|/ongs/:id`, `PUT /usuarios/:id|/empresas/:id|/ongs/:id` |
| `alimentosService.js` | `alimentosHttp.js` | `GET /alimentos`, `GET /alimentos/:id`, `GET /empresas/:id/alimentos`, `POST /alimentos`, `PUT /alimentos/:id`, `DELETE /alimentos/:id` |
| `empresasService.js` | `empresasHttp.js` | `GET /empresas`, `GET /empresas/:id` |
| `pedidosService.js` | `pedidosHttp.js` | `GET /pedidos`, `POST /pedidos`, `DELETE /pedidos/:id` |
| `favoritosService.js` | `favoritosHttp.js` | `GET /favoritos`, `POST /favoritos`, `DELETE /favoritos/:id` |
| `catalogoAuxService.js` | `catalogoAuxHttp.js` | `GET /categorias`, `GET /tipos-peso` |
| `mediaService.js` | `mediaHttp.js` | `POST /uploads/imagem` (`FormData`), `DELETE /uploads/imagem?publicId=...`

 |

### 5.3 Escopo Obrigatório de `docs/CONTRATO_API.md`

Documentar de forma direta e executável para o futuro repositório back-end:

1. **Stack e Ambiente do Back-end:** Node.js (Express/Fastify) no **Render**, MySQL compatível no **TiDB Cloud Serverless** (exigindo conexão TLS/SSL obrigatória, ex.: `ssl: { rejectUnauthorized: true }`), upload via SDK **Cloudinary** no servidor, e lista de env vars do servidor (`PORT`, `DATABASE_URL` ou `DB_HOST/PORT/USER/PASSWORD/NAME`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
2. **Padrões HTTP e CORS:** base `/v1/mesa-plus`, endpoint `GET /health` (retorna `{ ok: true, db: 'up', timestamp }` para monitoramento/warm-up do Render), CORS liberando domínio de produção da Vercel, previews configurados e `http://localhost:5173`, cabeçalhos `Authorization`/`Content-Type`, paginação `PaginatedResponse` e erros `AppErrorShape` (`400`, `401`, `403`, `404`, `408`, `409`, `422`, `500`).


3. **Catálogo Completo de Endpoints:** tabela + payloads de entrada/saída para todas as rotas listadas na Seção 5.2, sinalizando rotas públicas vs. protegidas por JWT e `role` permitido (`usuario`, `empresa`, `ong`).
4. **Modelo Relacional MySQL / TiDB Cloud:** mapeamento `camelCase ↔ snake_case` e definições DDL de referência para `tbl_usuarios`, `tbl_empresas`, `tbl_ongs`, `tbl_categorias`, `tbl_tipos_peso`, `tbl_alimentos`, `tbl_alimento_categorias`, `tbl_pedidos`, `tbl_favoritos` e `tbl_codigos_recuperacao` — destacando `UNIQUE (email)` por tabela de conta, `UNIQUE (cpf)`, `UNIQUE (cnpj_mei)`, `UNIQUE (solicitante_tipo, solicitante_id, id_empresa)` em favoritos, `ON DELETE` adequados e pares `*_url`/`*_public_id`.


5. **Transações Críticas e Regras de Estoque:**
* **Criação de reserva (`POST /pedidos`):** transação SQL com `SELECT ... FROM tbl_alimentos WHERE id = ? FOR UPDATE`; validar `status = 'disponivel'`, `data_validade >= CURDATE()` e `quantidade >= :qtd`; decrementar `quantidade`, atualizar `status = 'esgotado'` se zerar e inserir em `tbl_pedidos` com `status = 'reservado'`.


* **Cancelamento (`DELETE /pedidos/:id`):** transação verificando dono (`solicitante_tipo`, `solicitante_id`) e status `'reservado'`; marcar `'cancelado'`, somar `quantidade` de volta em `tbl_alimentos` e reabrir `status = 'disponivel'` se `data_validade >= CURDATE()`.


* **Validade dinâmica:** recalcular/filtrar `data_validade < CURDATE()` como `'vencido'` nas consultas de catálogo (`apenasDisponiveis=true` padrão).




6. **Fluxo de Upload Cloudinary via Back-end:** `POST /uploads/imagem` (`multipart/form-data`, campo `file` + `folder` opcional whitelisted em `['perfis', 'alimentos']`), validação MIME (`image/jpeg`, `image/png`, `image/webp`) e tamanho (`<= 5 MB`), upload assinado para `mesaplus/<folder>` com transformação/otimização no Cloudinary e retorno `{ url, publicId }`; exclusão via `DELETE /uploads/imagem?publicId=...` restrita a usuários autenticados e prefixo `mesaplus/`.



### 5.4 Escopo Obrigatório de `docs/DEPLOY_VERCEL.md`

1. **Checklist Pré-Deploy:** `npm run lint`, `npm run build`, checagem de imports *case-sensitive* e `vercel.json`.
2. **Deploy Inicial na Vercel (Modo Mock — `VITE_USE_MOCKS=true`):** criação do projeto a partir do Git, Framework `Vite`, Root Directory `.`, Build `npm run build`, Output `dist`, variáveis `VITE_USE_MOCKS=true`, `VITE_MOCK_DELAY_MS=250`, `VITE_API_URL`, `VITE_API_TIMEOUT_MS=60000`, e validação pós-deploy (incluindo reload direto em rotas profundas como `/app/catalogo` e `/cadastro/empresa`).
3. **Guia de Virada para Produção Real (`VITE_USE_MOCKS=false`):** pré-requisitos no Render/TiDB Cloud/Cloudinary (`GET /health` verde, seeds de `tbl_categorias` e `tbl_tipos_peso`, CORS atualizado com domínio final da Vercel), alteração das env vars na Vercel (`VITE_USE_MOCKS=false` e `VITE_API_URL=https://<servico>[.onrender.com/v1/mesa-plus](https://.onrender.com/v1/mesa-plus)`), redeploy, roteiro de smoke test pós-virada e procedimento de rollback imediato (`VITE_USE_MOCKS=true`).

## 6. Regras de Negócio e Fluxos por Perfil

Executar validação E2E completa após reset limpo do banco mock (`resetMockDb()` no console ou limpeza de `mesaplus_v2_db_v1` / `mesaplus_v2_session`):

* **Público / Auth:**
* Landing Page (`/`) com âncoras `#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios` e CTAs funcionais; rota inexistente exibe `NotFoundPage`.


* Cadastro dos 3 perfis (`/cadastro` → `/cadastro/usuario`, `/cadastro/empresa`, `/cadastro/ong`): testar validação de CPF/CNPJ inválidos, senha fora de 10–14 caracteres ou sem critério, conflito `409` por e-mail duplicado no mesmo perfil e CPF/CNPJ duplicado, além da permissão de mesmo e-mail em perfis distintos.


* Login dos 3 perfis seed e recém-criados, redirecionamento automático (`empresa → /app/empresa/alimentos`; `ong`/`usuario` → `/app/catalogo`), bloqueio de rotas públicas quando autenticado (`PublicOnlyRoute`) e recuperação de senha em 3 etapas com login posterior usando a nova senha.


* Logout limpa `mesaplus_v2_session` e redireciona para `/login`.




* **Empresa:**
* Acessa `/app/empresa/alimentos`, `/app/empresa/alimentos/novo`, `/app/perfil` e `/app/sobre-nos`; tentativa de acessar `/app/catalogo`, `/app/pedidos` ou `/app/favoritos` é bloqueada pelo `ProtectedRoute`.


* Cadastra alimento com upload de imagem comprimida (`{ url, publicId }`), edita inline no `AlimentoModal` (`canEdit={true}`) sem recarregar a página e remove alimento com atualização imediata da paginação.


* Atualiza dados cadastrais (incluindo `endereco` e foto) em `/app/perfil` com `cnpjMei` somente leitura e confirma sincronização imediata do nome/avatar na `AppNavbar`.




* **ONG:**
* Acessa `/app/catalogo`, `/app/pedidos`, `/app/favoritos`, `/app/perfil` e `/app/sobre-nos`; bloqueada em `/app/empresa/*`.


* Valida catálogo exibindo apenas itens disponíveis (`apenasDisponiveis: true`), combinação `AND` de filtros (categoria + empresa + data de validade + busca com debounce), paginação, `CarrosselEmpresas` e `EmpresaModal` com painel lateral de alimento.


* Reserva alimento (decremento de estoque e transição para `'esgotado'` ao zerar), visualiza em `/app/pedidos`, cancela reserva com estorno imediato de estoque no catálogo, favorita/desfavorita empresa (sem duplicar) e edita perfil sem campo CPF/CNPJ.




* **Usuário (Cidadão):**
* Mesmo fluxo funcional de catálogo, reservas, cancelamentos e favoritos da ONG, validando isolamento completo de dados entre conta `usuario` e conta `ong`.


* Em `/app/perfil`, confirma `cpf` mascarado somente leitura, edição de `nome`/`email`/`telefone`/foto e atalho seguro de troca de senha em `/recuperar-senha` já na etapa de nova senha.





## 7. Restrições (NÃO FAZER)

* Não editar ou importar arquivos de `legacy-src/`.
* Não acoplar mocks diretamente nos componentes.
* Não criar código de servidor back-end (Express/Fastify/Prisma/SQL executável) dentro deste repositório front-end; o back-end será entregue apenas como especificação em `docs/CONTRATO_API.md`.
* Não introduzir nenhuma referência, URL, SDK ou comentário voltado à Azure.
* Não alterar a identidade visual consolidada na Fase 09 nem quebrar contratos já estáveis de `src/services/`.
* Não deixar `VITE_USE_MOCKS=false` ativado por padrão no `.env.example` (manter `true` até a virada real na Vercel).

## 8. Critérios de Pronto e Validação no Antigravity

1. **Auditoria estática limpa:**
* Verificação automática de *case-sensitivity* de todos os imports relativos em `src/` retornando `0` divergências.
* Busca global em `src/` retornando `0` ocorrências de `legacy-src`, `azure`, `image2url`, `localhost:8080` (fora de `src/config/env.js`), `alert(`, `window.location.reload` e `console.log`/`console.debug`.
* `npm run lint` e `npm run build` concluídos sem erros; `npm run preview` carrega a aplicação sem erros no console.


2. **Validação da camada HTTP (`httpClient.js` + `adapters/http/*`):**
* Revisão confirmando 100% de paridade de assinaturas entre `adapters/mock/*` e `adapters/http/*`.
* Teste rápido de resiliência (temporariamente apontando `VITE_USE_MOCKS=false` para uma porta local fechada) comprovando que `httpClient.js` lança `AppError` (`NETWORK_ERROR`/`TIMEOUT`) e exibe toast amigável sem quebrar a UI; restaurar `VITE_USE_MOCKS=true` ao terminar.


3. **QA E2E no navegador (`npm run dev`):**
* Todos os cenários da Seção 6 executados e aprovados nos 3 perfis (`empresa`, `ong`, `usuario`) em desktop (`1280px+`) e mobile (`375px`), com console do navegador sem erros.
* `vercel.json` validado com rewrite SPA e headers de segurança; `docs/CONTRATO_API.md` e `docs/DEPLOY_VERCEL.md` criados e revisados.


4. Aplicar em `docs/STATUS.md` exatamente a atualização definida na Seção 9.

## 9. Atualização do `STATUS.md`

Ao concluir o build e a validação desta fase, o Antigravity deve atualizar `docs/STATUS.md` com:

* **Fase Atual:** `Fase 10 — QA, Preparação para API e Deploy na Vercel (100% concluída)` — **Front-end MesaPlus v2 finalizado e pronto para deploy na Vercel e integração com Render + TiDB Cloud (MySQL) + Cloudinary**
* **Marcar como concluído (`[x]`):**
* Auditoria completa de `src/services/httpClient.js` (timeout tolerante a *cold start* do Render, tratamento `FormData`/`204`/`401`/`TIMEOUT`/`NETWORK_ERROR`) e paridade dos 8 adaptadores em `src/services/adapters/http/*`
* Auditoria estática de imports *case-sensitive* (Linux/Vercel), limpeza de logs/código morto e revisão de `package.json`, `.env.example` e `vercel.json`
* QA E2E validado nos 3 perfis (`empresa`, `ong`, `usuario`), fluxos públicos/auth e responsividade sem erros de console ou build
* Documentação de handoff `docs/CONTRATO_API.md` (endpoints, DDL MySQL/TiDB Cloud, transações de estoque, CORS e upload Cloudinary via back-end) e guia `docs/DEPLOY_VERCEL.md` (deploy inicial + virada `VITE_USE_MOCKS=false`)


* **Última Entrega:** Fechamento técnico da v2 do front-end com endurecimento de `src/services/httpClient.js` (suporte a *cold start* do Render via `VITE_API_TIMEOUT_MS=60000`), paridade auditada em todos os `adapters/http/*`, checagem *case-sensitive* e limpeza de código, validação de `vercel.json`/`.env.example`, QA E2E aprovado nos 3 perfis e geração de `docs/CONTRATO_API.md` e `docs/DEPLOY_VERCEL.md`.
* **Próximos Passos:** Publicar o front-end na Vercel seguindo `docs/DEPLOY_VERCEL.md` (modo mock inicial) e iniciar o desenvolvimento do back-end Node.js (Render) + MySQL (TiDB Cloud) + Cloudinary a partir de `docs/CONTRATO_API.md` para executar a virada `VITE_USE_MOCKS=false`.
* **Pendências e Alertas:** Remover o alerta da Fase 10 (resolvido). Manter apenas lembrete operacional: ao virar para produção real (`VITE_USE_MOCKS=false`), garantir seed inicial das tabelas `tbl_categorias` e `tbl_tipos_peso` no TiDB Cloud e CORS liberado para o domínio final da Vercel no Render.