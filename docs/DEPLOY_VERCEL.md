# Guia de Deploy na Vercel — MesaPlus v2

Este guia cobre o checklist pré-deploy, a publicação inicial na Vercel em **modo mock** (`VITE_USE_MOCKS=true`) e o procedimento seguro de virada para o back-end real (**Node.js no Render + TiDB Cloud MySQL + Cloudinary**) com rollback imediato.

---

## 1. Checklist Pré-Deploy

Execute localmente antes de enviar o branch principal para a Vercel:

1. **Lint limpo:**
   ```bash
   npm run lint
   ```
   Esperado: `0` erros e `0` warnings.

2. **Build de produção limpo:**
   ```bash
   npm run build
   ```
   Esperado: saída em `dist/` gerada sem erros ou avisos de tamanho de chunk.

3. **Validação de preview local:**
   ```bash
   npm run preview
   ```
   Validar carregamento inicial, navegação por rotas profundas e console sem erros.

4. **Verificações de repositório:**
   * `vercel.json` presente na raiz com rewrite SPA (`/(.*) -> /index.html`), headers de segurança (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) e cache imutável para `/assets/(.*)`.
   * Nenhum import relativo com divergência de maiúsculas/minúsculas (builds da Vercel rodam em Linux *case-sensitive*).
   * `.env.example` atualizado mantendo `VITE_USE_MOCKS=true` por padrão (nunca commitar `.env.local` com segredos).

---

## 2. Deploy Inicial na Vercel (Modo Mock — `VITE_USE_MOCKS=true`)

1. Acesse o painel da **Vercel** e clique em **Add New → Project**.
2. Importe o repositório Git do `mesaplus-v2`.
3. Confirme as configurações de build:
   * **Framework Preset:** `Vite`
   * **Root Directory:** `.`
   * **Build Command:** `npm run build`
   * **Output Directory:** `dist`
4. Em **Environment Variables**, cadastre:
   | Chave | Valor inicial | Escopo |
   | :--- | :--- | :--- |
   | `VITE_USE_MOCKS` | `true` | Production / Preview |
   | `VITE_MOCK_DELAY_MS` | `250` | Production / Preview |
   | `VITE_API_URL` | `http://localhost:8080/v1/mesa-plus` | Production / Preview |
   | `VITE_API_TIMEOUT_MS` | `60000` | Production / Preview |
5. Clique em **Deploy**.

### Validação Pós-Deploy (Modo Mock)

* Acessar `/` e testar navegação pelas âncoras (`#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios`).
* Recarregar diretamente (`F5`) rotas profundas como `/login`, `/cadastro/empresa`, `/app/catalogo` e `/app/empresa/alimentos` — confirmar que o rewrite SPA em `vercel.json` responde `200 OK` sem `404` da Vercel.
* Realizar login com os 3 perfis seed e confirmar fluxos básicos e ausência de erros no console.

---

## 3. Virada para Produção Real (`VITE_USE_MOCKS=false`)

### Pré-requisitos no Back-end (Render + TiDB Cloud + Cloudinary)

1. Banco **TiDB Cloud Serverless** criado com DDL aplicado conforme `docs/CONTRATO_API.md` e conexão TLS/SSL ativa (`ssl: { rejectUnauthorized: true }`).
2. **Seeds obrigatórios** executados em `tbl_categorias` e `tbl_tipos_peso` (ver Seção 4 de `docs/CONTRATO_API.md`).
3. Serviço Node.js no **Render** com todas as variáveis de ambiente configuradas (incluindo credenciais Cloudinary e `CORS_ORIGIN` contendo o domínio final da Vercel).
4. Endpoint `GET https://<seu-servico>.onrender.com/v1/mesa-plus/health` retornando `200 OK` com `{ "ok": true, "db": "up" }`.

### Passos de Virada na Vercel

1. Em **Project Settings → Environment Variables**, atualize:
   * `VITE_USE_MOCKS` → `false`
   * `VITE_MOCK_DELAY_MS` → `0`
   * `VITE_API_URL` → `https://<seu-servico>.onrender.com/v1/mesa-plus`
   * `VITE_API_TIMEOUT_MS` → `60000`
2. Acione **Redeploy** na aba **Deployments** (sem cache de build, pois variáveis `VITE_*` são injetadas em tempo de build).

### Smoke Test Pós-Virada

1. Cadastro e login de uma conta real (verificar resposta sem campo `senha`).
2. Upload de imagem em alimento ou perfil (`POST /uploads/imagem`) retornando `{ url, publicId }` do Cloudinary.
3. Catálogo com filtros combináveis (`GET /alimentos`), criação e cancelamento de reserva (`POST /pedidos` e `DELETE /pedidos/:id`) validando decremento/estorno de estoque.
4. Edição de perfil (`PUT /usuarios/:id`, `/empresas/:id` ou `/ongs/:id`) e sincronização imediata na navbar.
5. Conferir ausência de erros de CORS ou `401` inesperado no console do navegador.

### Rollback Imediato

Caso o back-end apresente indisponibilidade crítica após a virada:

1. Volte `VITE_USE_MOCKS` para `true` nas Environment Variables da Vercel (ou promova o deployment anterior em **Deployments → Promote to Production**).
2. Dispare um novo **Redeploy** se tiver alterado a variável.
