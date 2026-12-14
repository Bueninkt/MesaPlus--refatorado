# Contrato Definitivo de API — MesaPlus v2

Especificação de handoff para implementação do back-end definitivo do **MesaPlus v2** em **Node.js (Render) + MySQL compatível (TiDB Cloud Serverless) + Cloudinary**. Este documento reflete com exatidão os contratos consumidos por `src/services/httpClient.js` e pelos 8 adaptadores em `src/services/adapters/http/*`.

---

## 1. Stack e Variáveis de Ambiente do Back-end

* **Runtime / Framework:** Node.js (Express ou Fastify), hospedado no **Render**.
* **Banco de Dados:** **TiDB Cloud Serverless** (compatível com MySQL 8), exigindo conexão **TLS/SSL obrigatória** (ex.: `ssl: { rejectUnauthorized: true }`).
* **Armazenamento de Mídia:** SDK oficial **Cloudinary** exclusivamente no servidor (nenhuma credencial do Cloudinary deve ser exposta ao front-end).

### Variáveis de Ambiente do Servidor (Render)

| Variável | Obrigatória | Descrição / Exemplo |
| :--- | :---: | :--- |
| `PORT` | Sim | Porta HTTP injetada pelo Render (ex.: `8080` ou `10000`). |
| `DATABASE_URL` | Sim* | String MySQL com TLS (ex.: `mysql://user:pass@host:4000/mesaplus?ssl={"rejectUnauthorized":true}`). |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Sim* | Alternativa caso não utilize `DATABASE_URL` (`DB_PORT` padrão no TiDB Cloud: `4000`). |
| `JWT_SECRET` | Sim | Segredo forte para assinatura de JWT de sessão. |
| `JWT_EXPIRES_IN` | Não | Tempo de expiração do JWT (ex.: `7d`). |
| `CORS_ORIGIN` | Sim | Lista separada por vírgulas das origens liberadas (ex.: `https://mesaplus.vercel.app,http://localhost:5173`). |
| `CLOUDINARY_CLOUD_NAME` | Sim | Nome do cloud no Cloudinary. |
| `CLOUDINARY_API_KEY` | Sim | Chave de API do Cloudinary. |
| `CLOUDINARY_API_SECRET` | Sim | Segredo de API do Cloudinary. |

*\*Use `DATABASE_URL` ou o conjunto `DB_*`.*

---

## 2. Padrões HTTP, CORS, Paginação e Erros

* **URL Base:** `/v1/mesa-plus` (ex.: `https://<servico>.onrender.com/v1/mesa-plus`).
* **Healthcheck (`GET /health`):**
  * Público, deve verificar conectividade com o TiDB Cloud (`SELECT 1`).
  * Retorno `200 OK`: `{ "ok": true, "db": "up", "timestamp": "2026-12-14T19:00:00.000Z" }`.
  * Utilizado para monitoramento e *warm-up* contra *cold start* no Render.
* **Resiliência a *Cold Start* (Cliente):**
  * O front-end aplica `VITE_API_TIMEOUT_MS=60000` (60s) por padrão em `httpClient.js` e `90000` (90s) em `POST /uploads/imagem`.
* **CORS:**
  * Permitir origens configuradas em `CORS_ORIGIN` (domínio de produção da Vercel, previews autorizados e `http://localhost:5173`).
  * Métodos permitidos: `GET, POST, PUT, PATCH, DELETE, OPTIONS`.
  * Cabeçalhos permitidos: `Authorization, Content-Type`.
* **Cabeçalhos de Requisição:**
  * `Authorization: Bearer <jwt>` enviado automaticamente em rotas autenticadas.
  * `Content-Type: application/json` enviado em corpos JSON; em `FormData` (`POST /uploads/imagem`), o navegador define `multipart/form-data` com `boundary` automaticamente.
* **Convenções de Dados:**
  * JSON em **`camelCase`**.
  * Documentos e telefones sempre apenas com dígitos (`cpf`: 11 dígitos, `cnpjMei`: 14 dígitos, `telefone`: 10–11 dígitos).
  * E-mails normalizados com `trim().toLowerCase()`.
  * Datas civis (`dataValidade`): `YYYY-MM-DD`; timestamps: ISO 8601 UTC (`YYYY-MM-DDTHH:mm:ss.sssZ`).
  * `senha` e `senhaHash` **nunca** são retornados em respostas JSON.
  * Respostas `204 No Content` / `205` ou corpo vazio são tratadas como `null` pelo cliente.
  * Queries com valores `undefined`, `null`, `''` ou `NaN` são omitidas pelo `httpClient.js`.

### Resposta Paginada (`PaginatedResponse<T>`)

```json
{
  "items": [],
  "pagination": {
    "page": 1,
    "pageSize": 6,
    "totalItems": 0,
    "totalPages": 1
  }
}
```

### Erro Padronizado (`AppErrorShape`)

```json
{
  "code": "CONFLICT",
  "message": "Já existe um cadastro com os dados informados.",
  "fieldErrors": {
    "email": "Este e-mail já está cadastrado para este perfil."
  }
}
```

* Códigos HTTP esperados: `400` (`VALIDATION_ERROR`), `401` (`UNAUTHORIZED` — dispara evento `mesaplus:unauthorized` apenas quando a requisição enviou token e `skipUnauthorizedEvent` não é `true`), `403` (`FORBIDDEN`), `404` (`NOT_FOUND`), `408` (`TIMEOUT` — gerado no cliente em `AbortError`), `409` (`CONFLICT`, `OUT_OF_STOCK`, `ALREADY_FAVORITED`), `422` (`VALIDATION_ERROR`, `INVALID_FILE_TYPE`, `FILE_TOO_LARGE`), `500` (`INTERNAL_ERROR`).

---

## 3. Catálogo Completo de Endpoints

Todas as rotas abaixo são relativas a `${VITE_API_URL}` (ex.: `/v1/mesa-plus`).

### 3.1 Autenticação e Cadastro (`authService` → `authHttp.js`)

| Método | Rota | Acesso | Observações |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Público (`skipAuth`) | Valida `tipo + email + senha`. Retorna `{ token, user }`. |
| `POST` | `/auth/logout` | Autenticado | Encerra/revoga sessão (best-effort no cliente). Retorna `{ ok: true }`. |
| `POST` | `/usuarios` | Público (`skipAuth`) | Cadastra `usuario` (Cidadão). Retorna `Usuario` sem `senha`. |
| `POST` | `/empresas` | Público (`skipAuth`) | Cadastra `empresa`. Retorna `Empresa` sem `senha`. |
| `POST` | `/ongs` | Público (`skipAuth`) | Cadastra `ong`. Retorna `Ong` sem `senha`. |
| `POST` | `/auth/recuperar-senha/enviar-codigo` | Público (`skipAuth`) | Gera código de 6 dígitos (TTL 15 min) em `tbl_codigos_recuperacao`. |
| `POST` | `/auth/recuperar-senha/validar-codigo` | Público (`skipAuth`) | Valida código e retorna `{ verified: true, resetToken }`. |
| `PUT` | `/auth/recuperar-senha/redefinir` | Híbrido | Autorizado por `resetToken` (`skipAuth: true`) ou por JWT Bearer (`skipAuth: false`, vindo de `/app/perfil`). |

**Payloads:**
* `POST /auth/login` → req: `{ email, senha, tipo: 'usuario' | 'empresa' | 'ong' }` | res: `{ token: string, user: Usuario | Empresa | Ong }`
* `POST /usuarios` → req: `{ nome, email, senha, telefone, cpf }` | res: `201 Created` `Usuario` (sem `senha`)
* `POST /empresas` → req: `{ nome, email, senha, telefone, cnpjMei, endereco }` | res: `201 Created` `Empresa` (sem `senha`)
* `POST /ongs` → req: `{ nome, email, senha, telefone }` | res: `201 Created` `Ong` (sem `senha`)
* Conflitos de unicidade retornam `409 Conflict` com `code: 'CONFLICT'` e `fieldErrors` (`email`, `cpf` ou `cnpjMei`).
* `POST /auth/recuperar-senha/enviar-codigo` → req: `{ email, tipo }` | res: `{ sent: true, expiresInMinutes: 15 }`
* `POST /auth/recuperar-senha/validar-codigo` → req: `{ email, tipo, codigo }` | res: `{ verified: true, resetToken: string }`
* `PUT /auth/recuperar-senha/redefinir` → req: `{ tipo, novaSenha, email?, resetToken?, userId? }` | res: `{ updated: true }`

### 3.2 Perfil (`perfilService` → `perfilHttp.js`)

| Método | Rota | Acesso / Role | Observações |
| :--- | :--- | :--- | :--- |
| `GET` | `/usuarios/:id` | JWT (`usuario`, próprio `id`) | Retorna `Usuario` sem `senha`/`senhaHash`. |
| `PUT` | `/usuarios/:id` | JWT (`usuario`, próprio `id`) | Req: `{ nome, email, telefone, foto }`. `cpf` e `senha` são imutáveis aqui. |
| `GET` | `/empresas/:id` | JWT (`empresa`, próprio `id` ou consulta pública) | Retorna `Empresa` sem `senha`/`senhaHash`. |
| `PUT` | `/empresas/:id` | JWT (`empresa`, próprio `id`) | Req: `{ nome, email, telefone, endereco, foto }`. `cnpjMei` e `senha` são imutáveis aqui. |
| `GET` | `/ongs/:id` | JWT (`ong`, próprio `id`) | Retorna `Ong` sem `senha`/`senhaHash`. |
| `PUT` | `/ongs/:id` | JWT (`ong`, próprio `id`) | Req: `{ nome, email, telefone, foto }`. `senha` é imutável aqui. |

* `foto` é `{ url: string, publicId: string } | null`.
* Unicidade de `email` validada **por tabela** (`tbl_usuarios`, `tbl_empresas`, `tbl_ongs`), retornando `409` com `fieldErrors.email` se duplicado.

### 3.3 Alimentos (`alimentosService` → `alimentosHttp.js`)

| Método | Rota | Acesso / Role | Query / Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/alimentos` | JWT (`ong`, `usuario`, `empresa`) | Query: `categoriaId?`, `empresaId?`, `dataValidadeAte?`, `busca?`, `apenasDisponiveis` (default `true`), `page?`, `pageSize?`. Filtros combináveis com **`AND`**. Retorna `PaginatedResponse<Alimento>`. |
| `GET` | `/alimentos/:id` | JWT | Retorna `Alimento` completo (com `empresa`, `tipoPeso`, `categorias`). |
| `GET` | `/empresas/:id/alimentos` | JWT | Query: `page` (default `1`), `pageSize` (default `10`), `apenasDisponiveis` (default `false`). Retorna `PaginatedResponse<Alimento>`. |
| `POST` | `/alimentos` | JWT (`empresa`) | Req: `{ nome, descricao, dataValidade, quantidade, peso, tipoPesoId, categoriaIds: number[], imagem: MediaAsset | null }`. `empresaId` vem do JWT. Retorna `201 Created` `Alimento`. |
| `PUT` | `/alimentos/:id` | JWT (`empresa`, dona do item) | Req parcial/completa com mesmos campos + `status?`. Retorna `Alimento` atualizado. |
| `DELETE` | `/alimentos/:id` | JWT (`empresa`, dona do item) | Retorna `{ removed: true, id }` ou `204 No Content`. |

### 3.4 Empresas (`empresasService` → `empresasHttp.js`)

| Método | Rota | Acesso / Role | Query / Retorno |
| :--- | :--- | :--- | :--- |
| `GET` | `/empresas` | JWT | Query opcional: `busca`. Retorna `Empresa[]` (o adapter também aceita `{ items: Empresa[] }`). |
| `GET` | `/empresas/:id` | JWT | Retorna `Empresa` sem `senha`. |

### 3.5 Pedidos / Reservas (`pedidosService` → `pedidosHttp.js`)

| Método | Rota | Acesso / Role | Query / Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/pedidos` | JWT (`ong`, `usuario`) | Query: `page` (default `1`), `pageSize` (default `4`), `incluirCancelados` (default `false`). Isolado por `(solicitanteTipo, solicitanteId)` do JWT. Retorna `PaginatedResponse<Pedido>`. |
| `POST` | `/pedidos` | JWT (`ong`, `usuario`) | Req: `{ alimentoId, quantidade }`. Executa transação atômica de estoque. Retorna `201 Created` `Pedido`. |
| `DELETE` | `/pedidos/:id` | JWT (`ong`, `usuario`, dono) | Cancela reserva e estorna estoque em transação. Retorna `{ pedido, alimentoAtualizado }`. |

### 3.6 Favoritos (`favoritosService` → `favoritosHttp.js`)

| Método | Rota | Acesso / Role | Query / Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/favoritos` | JWT (`ong`, `usuario`) | Query: `page` (default `1`), `pageSize` (default `6`) → `PaginatedResponse<Favorito>`. **Modo check:** quando `empresaId` for informado na query (`GET /favoritos?empresaId=:id`), pode retornar `{ favorited: boolean, favoritoId: number | null }` (o adapter também suporta fallback lendo `items`). |
| `POST` | `/favoritos` | JWT (`ong`, `usuario`) | Req: `{ empresaId }`. Duplicidade retorna `409` (`code: 'ALREADY_FAVORITED'`). Retorna `201 Created` `Favorito`. |
| `DELETE` | `/favoritos/:id` | JWT (`ong`, `usuario`, dono) | Retorna `{ removed: true, id }` ou `204 No Content`. |

### 3.7 Dados Auxiliares (`catalogoAuxService` → `catalogoAuxHttp.js`)

| Método | Rota | Acesso | Retorno |
| :--- | :--- | :--- | :--- |
| `GET` | `/categorias` | Público ou JWT | `Categoria[]` (`{ id, nome }`) |
| `GET` | `/tipos-peso` | Público ou JWT | `TipoPeso[]` (`{ id, tipo }`) |

### 3.8 Mídia / Cloudinary (`mediaService` → `mediaHttp.js`)

| Método | Rota | Acesso | Payload / Query |
| :--- | :--- | :--- | :--- |
| `POST` | `/uploads/imagem` | JWT | `multipart/form-data`: campo `file` + campo `folder` opcional (`'perfis'` \| `'alimentos'`). Timeout cliente: `90000ms`. Retorna `{ url, publicId }`. |
| `DELETE` | `/uploads/imagem` | JWT | Query string `?publicId=mesaplus/...`. Retorna `{ removed: true, publicId }` ou `204 No Content`. |

---

## 4. Modelo Relacional MySQL / TiDB Cloud

### Mapeamento `camelCase ↔ snake_case`

| JSON (`camelCase`) | Coluna MySQL (`snake_case`) |
| :--- | :--- |
| `cnpjMei` | `cnpj_mei` |
| `foto: { url, publicId }` | `foto_url`, `foto_public_id` |
| `imagem: { url, publicId }` | `imagem_url`, `imagem_public_id` |
| `empresaId` | `id_empresa` |
| `tipoPesoId` | `id_tipo_peso` |
| `alimentoId` | `id_alimento` |
| `dataValidade` | `data_validade` |
| `solicitanteTipo` | `solicitante_tipo` |
| `solicitanteId` | `solicitante_id` |
| `createdAt` / `updatedAt` | `created_at` / `updated_at` |

### DDL de Referência (MySQL 8 / TiDB Cloud)

```sql
CREATE TABLE tbl_usuarios (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  cpf CHAR(11) NOT NULL,
  telefone VARCHAR(11) NOT NULL,
  foto_url VARCHAR(500) NULL,
  foto_public_id VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email),
  UNIQUE KEY uq_usuarios_cpf (cpf)
);

CREATE TABLE tbl_empresas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  cnpj_mei CHAR(14) NOT NULL,
  telefone VARCHAR(11) NOT NULL,
  endereco VARCHAR(150) NOT NULL,
  foto_url VARCHAR(500) NULL,
  foto_public_id VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_empresas_email (email),
  UNIQUE KEY uq_empresas_cnpj_mei (cnpj_mei)
);

CREATE TABLE tbl_ongs (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  telefone VARCHAR(11) NOT NULL,
  foto_url VARCHAR(500) NULL,
  foto_public_id VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_ongs_email (email)
);

CREATE TABLE tbl_categorias (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(60) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categorias_nome (nome)
);

CREATE TABLE tbl_tipos_peso (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  tipo VARCHAR(20) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_tipos_peso_tipo (tipo)
);

CREATE TABLE tbl_alimentos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_empresa INT UNSIGNED NOT NULL,
  id_tipo_peso INT UNSIGNED NOT NULL,
  nome VARCHAR(60) NOT NULL,
  descricao VARCHAR(500) NOT NULL,
  data_validade DATE NOT NULL,
  quantidade INT UNSIGNED NOT NULL,
  peso DECIMAL(10, 2) NOT NULL,
  imagem_url VARCHAR(500) NULL,
  imagem_public_id VARCHAR(255) NULL,
  status ENUM('disponivel', 'esgotado', 'vencido', 'inativo') NOT NULL DEFAULT 'disponivel',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_alimentos_empresa (id_empresa),
  KEY idx_alimentos_status_validade (status, data_validade),
  CONSTRAINT fk_alimentos_empresa FOREIGN KEY (id_empresa) REFERENCES tbl_empresas (id) ON DELETE CASCADE,
  CONSTRAINT fk_alimentos_tipo_peso FOREIGN KEY (id_tipo_peso) REFERENCES tbl_tipos_peso (id) ON DELETE RESTRICT
);

CREATE TABLE tbl_alimento_categorias (
  alimento_id INT UNSIGNED NOT NULL,
  categoria_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (alimento_id, categoria_id),
  KEY idx_ac_categoria (categoria_id),
  CONSTRAINT fk_ac_alimento FOREIGN KEY (alimento_id) REFERENCES tbl_alimentos (id) ON DELETE CASCADE,
  CONSTRAINT fk_ac_categoria FOREIGN KEY (categoria_id) REFERENCES tbl_categorias (id) ON DELETE RESTRICT
);

CREATE TABLE tbl_pedidos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  solicitante_tipo ENUM('usuario', 'ong') NOT NULL,
  solicitante_id INT UNSIGNED NOT NULL,
  id_alimento INT UNSIGNED NULL,
  id_empresa INT UNSIGNED NOT NULL,
  quantidade INT UNSIGNED NOT NULL,
  status ENUM('reservado', 'cancelado') NOT NULL DEFAULT 'reservado',
  alimento_snapshot JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_pedidos_solicitante (solicitante_tipo, solicitante_id, status),
  KEY idx_pedidos_alimento (id_alimento),
  CONSTRAINT fk_pedidos_alimento FOREIGN KEY (id_alimento) REFERENCES tbl_alimentos (id) ON DELETE SET NULL,
  CONSTRAINT fk_pedidos_empresa FOREIGN KEY (id_empresa) REFERENCES tbl_empresas (id) ON DELETE CASCADE
);

CREATE TABLE tbl_favoritos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  solicitante_tipo ENUM('usuario', 'ong') NOT NULL,
  solicitante_id INT UNSIGNED NOT NULL,
  id_empresa INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_favoritos_solicitante_empresa (solicitante_tipo, solicitante_id, id_empresa),
  CONSTRAINT fk_favoritos_empresa FOREIGN KEY (id_empresa) REFERENCES tbl_empresas (id) ON DELETE CASCADE
);

CREATE TABLE tbl_codigos_recuperacao (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(120) NOT NULL,
  tipo ENUM('usuario', 'empresa', 'ong') NOT NULL,
  codigo_hash VARCHAR(255) NULL,
  reset_token_hash VARCHAR(255) NULL,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_recuperacao_email_tipo (email, tipo)
);
```

### Seed Inicial Obrigatório (`tbl_categorias` e `tbl_tipos_peso`)

```sql
INSERT IGNORE INTO tbl_categorias (id, nome) VALUES
  (1, 'Hortifrúti'),
  (2, 'Padaria'),
  (3, 'Laticínios'),
  (4, 'Grãos e Cereais'),
  (5, 'Bebidas'),
  (6, 'Mercearia');

INSERT IGNORE INTO tbl_tipos_peso (id, tipo) VALUES
  (1, 'kg'),
  (2, 'g'),
  (3, 'L'),
  (4, 'ml'),
  (5, 'un');
```

---

## 5. Transações Críticas e Regras de Estoque

1. **Criação de Reserva (`POST /pedidos`):**
   * Iniciar transação SQL.
   * Executar `SELECT * FROM tbl_alimentos WHERE id = ? FOR UPDATE`.
   * Validar que `status = 'disponivel'`, `data_validade >= CURDATE()` e `quantidade >= :qtd` (caso contrário, retornar `409` com `code: 'OUT_OF_STOCK'`).
   * Atualizar `quantidade = quantidade - :qtd` e definir `status = 'esgotado'` caso zere.
   * Inserir registro em `tbl_pedidos` com `status = 'reservado'` (e opcionalmente `alimento_snapshot` para histórico caso o lote seja excluído).
   * Confirmar com `COMMIT` (ou `ROLLBACK` em qualquer erro).

2. **Cancelamento de Reserva (`DELETE /pedidos/:id`):**
   * Iniciar transação SQL.
   * Buscar o pedido com `FOR UPDATE`; validar dono (`solicitante_tipo`, `solicitante_id`) → `403` se divergente, e validar `status = 'reservado'` → `409` se já cancelado.
   * Atualizar `tbl_pedidos.status = 'cancelado'`.
   * Se `id_alimento` ainda existir em `tbl_alimentos`: somar `quantidade` de volta e recalcular `status`: se não estiver `'inativo'` e `data_validade >= CURDATE()`, restaurar para `'disponivel'` (senão `'vencido'`).
   * Retornar `{ pedido, alimentoAtualizado }`.

3. **Validade Dinâmica:**
   * Nas consultas de `tbl_alimentos`, tratar dinamicamente `data_validade < CURDATE()` (para registros não `'inativo'`) como `status = 'vencido'`.
   * Quando `apenasDisponiveis=true` (padrão de `GET /alimentos`), filtrar `status = 'disponivel' AND quantidade > 0 AND data_validade >= CURDATE()`.

---

## 6. Fluxo de Upload Cloudinary via Back-end

* **`POST /uploads/imagem`:**
  * Aceita `multipart/form-data` com campo obrigatório `file` e campo opcional `folder`.
  * Whitelist de `folder`: `['perfis', 'alimentos']` (padrão `'alimentos'` ou `'geral'` conforme validação do servidor).
  * Validar MIME real (`image/jpeg`, `image/png`, `image/webp`) e tamanho (`<= 5 MB`), retornando `422` (`INVALID_FILE_TYPE` / `FILE_TOO_LARGE`) quando inválido.
  * Enviar upload assinado ao Cloudinary sob pasta `mesaplus/<folder>`, aplicando otimização/transformação automática (`quality: 'auto'`, `fetch_format: 'auto'`).
  * Retornar `200/201` com `{ "url": "<secure_url>", "publicId": "<public_id>" }`.
* **`DELETE /uploads/imagem?publicId=...`:**
  * Restrito a usuários autenticados (JWT).
  * Usar query string (e não `:publicId` na rota) porque IDs do Cloudinary contêm `/` (ex.: `mesaplus/alimentos/abc123`).
  * Validar que `publicId` começa com `mesaplus/` antes de chamar `cloudinary.uploader.destroy(publicId)`.
  * Retornar `{ "removed": true, "publicId": "<public_id>" }` ou `204 No Content`.
