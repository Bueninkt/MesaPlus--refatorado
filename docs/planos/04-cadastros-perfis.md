# Plano 04 — Cadastros de Perfis

## 1. Objetivo

Implementar o fluxo completo de cadastro para os três perfis do MesaPlus v2 (`usuario`, `empresa` e `ong`) por meio da tela de escolha de perfil (`HudCadastrosPage` em `/cadastro`), da página unificada de formulário (`CadastroPage` em `/cadastro/:tipo`), do componente reutilizável `PasswordInput`, dos schemas Zod centralizados em `src/schemas/cadastroSchemas.js` (com máscaras e validação real de dígitos verificadores de CPF/CNPJ) e do método `register` em `authService` (`authMock` e `authHttp`), assegurando unicidade de e-mail por perfil (`tipo + email`), `cpf` e `cnpjMei` com `AppError` 409 e `fieldErrors`, persistência no `mockStorage` e login imediato após o registro.

## 2. Pré-requisitos e Estado Esperado

* Dependências `zod`, `react-hook-form`, `@hookform/resolvers`, `sonner` e `lucide-react` instaladas e `AuthProvider` + `Toaster` configurados em `src/App.jsx`.
* Utilitários `src/utils/masks.js` (`maskPhone`, `maskCPF`, `maskCNPJ`, `unmaskDigits`), `src/utils/validators.js` (`isValidCPF`, `isValidCNPJ`) e `src/utils/errors.js` (`AppError`) criados na Fase 01.
* Schemas base em `src/schemas/commonSchemas.js` (`nomeSchema`, `emailSchema`, `senhaSchema`, `telefoneSchema`, `cpfSchema`, `cnpjMeiSchema`, `enderecoSchema`) e `src/schemas/authSchemas.js` (`getPasswordCriteria`) implementados nas Fases 01 e 03.
* Camada de serviços base (`src/services/mockStorage.js`, `src/services/httpClient.js`, `src/services/authService.js`, `authMock.js` e `authHttp.js`) operacional para login, logout e recuperação de senha.
* Layouts (`AuthLayout`), guards (`PublicOnlyRoute`), `src/router.jsx` (com placeholders em `/cadastro` e `/cadastro/:tipo`), primitivos básicos (`Button`, `Input`, `Select`, `Card`, `Spinner` em `src/components/ui/`) e páginas `LoginPage` e `RecuperarSenhaPage` concluídos nas Fases 02 e 03.



## 3. Referências no Legado (Somente Leitura)

* `legacy-src/pages/HudCadastros/HudCadastros.jsx` — consultar a apresentação das três modalidades de conta e redirecionamento para o login; ignorar `navbarHud` (substituída por `AuthLayout`) e rotas antigas (`/cadastroPessoa`, `/cadastroEmpresa`, `/cadastroOng`).


* `legacy-src/pages/CadastroPessoa/CadastroPessoa.jsx` — consultar os campos de pessoa física (`nome`, `email`, `senha`, `telefone`, `cpf`); corrigir normalização de `'pessoa'` para `'usuario'`, ativar a validação real de dígitos verificadores de CPF (comentada no legado) e remover a exigência de letra inicial maiúscula em `nome`.


* `legacy-src/pages/CadastroEmpresa/CadastroEmpresa.jsx` — consultar os campos de empresa (`nome`, `email`, `senha`, `telefone`, `cnpj` → `cnpjMei`, `endereco`); remover as travas legadas de `maxLength={15}` em `nome` e inicial maiúscula, unificar o limite de `endereco` em 150 caracteres e ativar a validação real de dígitos verificadores de CNPJ.


* `legacy-src/pages/CadastroOng/CadastroOng.jsx` — consultar os campos de ONG (`nome`, `email`, `senha`, `telefone`); remover trava de inicial maiúscula em `nome` e unificar a mensagem de tamanho da senha (10 a 14 caracteres).


* `legacy-src/pages/RecuperarNovaSenha/RecuperarNovaSenha.jsx` — referência para o feedback visual de critérios da senha; ignorar o regex restrito `/[!@#$%^&*]/` (usar exclusivamente o critério unificado da Seção 5.1 de `ARQUITETURA.md`) e eliminar o atraso artificial `setTimeout(..., 2470)`.



## 4. Arquivos a Criar ou Alterar em `src/`

* `[CRIAR] src/components/ui/PasswordInput/PasswordInput.jsx` — campo de senha reutilizável com `forwardRef` (compatível com `react-hook-form`), botão acessível de mostrar/ocultar (`Eye`/`EyeOff` do `lucide-react`) e checklist opcional de critérios em tempo real alimentado por `getPasswordCriteria`.
* `[CRIAR] src/components/ui/PasswordInput/PasswordInput.module.css` — estilos estruturais e semânticos do input de senha, botão toggle e lista de critérios utilizando apenas variáveis neutras de `src/styles/tokens.css`.
* `[CRIAR] src/schemas/cadastroSchemas.js` — schemas `cadastroUsuarioSchema`, `cadastroEmpresaSchema`, `cadastroOngSchema`, mapa `CADASTRO_SCHEMAS_BY_TIPO` e helper `getCadastroSchema(tipo)` reutilizando `commonSchemas` e `getPasswordCriteria` de `authSchemas.js`.
* `[CRIAR] src/pages/auth/HudCadastrosPage/HudCadastrosPage.jsx` — hub de escolha de perfil em `/cadastro` com três cards de navegação (`/cadastro/usuario`, `/cadastro/empresa`, `/cadastro/ong`) e link para `/login`.
* `[CRIAR] src/pages/auth/HudCadastrosPage/HudCadastrosPage.module.css` — layout limpo em grid responsivo básico para o hub de cadastros.
* `[CRIAR] src/pages/auth/CadastroPage/CadastroPage.jsx` — página unificada em `/cadastro/:tipo` que valida `:tipo`, configura `useForm` com `zodResolver`, aplica máscaras em tempo real, exibe erros de servidor por campo e integra `authService.register`.
* `[CRIAR] src/pages/auth/CadastroPage/CadastroPage.module.css` — layout estrutural do formulário unificado de cadastro.
* `[ALTERAR] src/services/adapters/mock/authMock.js` — implementar `register(tipo, payload)` com normalização, validação de unicidade (`tipo + email`, `cpf`, `cnpjMei`), persistência no `mockStorage` e retorno sem `senha`.
* `[ALTERAR] src/services/adapters/http/authHttp.js` — implementar `register(tipo, payload)` roteando para `POST /usuarios`, `POST /empresas` ou `POST /ongs` via `httpClient`.
* `[ALTERAR] src/services/authService.js` — expor `register: (tipo, payload) => adapter.register(tipo, payload)` na facade.
* `[ALTERAR] src/router.jsx` — substituir os placeholders de `/cadastro` e `/cadastro/:tipo` por `HudCadastrosPage` e `CadastroPage` (mantendo `AuthLayout` e `PublicOnlyRoute`).
* `[VERIFICAR/AJUSTAR] src/schemas/commonSchemas.js` — garantir que `nomeSchema` aceita 2–100 chars sem trava de maiúscula, `senhaSchema` segue a Seção 5.1 de `ARQUITETURA.md`, `cpfSchema` usa `isValidCPF`, `cnpjMeiSchema` usa `isValidCNPJ` e `enderecoSchema` exige 5–150 chars contendo letras.
* `[ALTERAR] src/pages/auth/LoginPage/LoginPage.jsx` — adotar `PasswordInput` (caso ainda use input manual) e ler opcionalmente `location.state?.registeredEmail` e `location.state?.registeredTipo` para pré-preencher o login após cadastro bem-sucedido, sem alterar regras da Fase 03.
* `[ALTERAR] src/pages/auth/RecuperarSenhaPage/RecuperarSenhaPage.jsx` — adotar `PasswordInput` nos campos de nova senha/confirmação, preservando integralmente o fluxo validado na Fase 03.



## 5. Contratos de Dados e Serviços (`src/services/`)

Seguir estritamente os contratos de `Usuario` (Seção 5.2), `Empresa` (Seção 5.3), `Ong` (Seção 5.4), `AppErrorShape` (Seção 5.9), as regras de validação/unicidade (Seção 5.1) e o padrão de adaptadores/storage (Seção 6) de `ARQUITETURA.md`.

### 5.1 Assinatura em `src/services/authService.js`

```js
/**
 * Cadastra uma nova conta no perfil informado e retorna a entidade sem o campo senha.
 * @param {'usuario' | 'empresa' | 'ong'} tipo
 * @param {Object} payload
 * @returns {Promise<Usuario | Empresa | Ong>}
 */
authService.register(tipo, payload)

```

### 5.2 Endpoints em `src/services/adapters/http/authHttp.js`

```js
const REGISTER_ENDPOINT_BY_TIPO = {
  usuario: '/usuarios',  // POST /usuarios -> { nome, email, senha, cpf, telefone }
  empresa: '/empresas',  // POST /empresas -> { nome, email, senha, cnpjMei, telefone, endereco }
  ong: '/ongs',          // POST /ongs     -> { nome, email, senha, telefone }
};

```

* Se `tipo` não existir no mapa, lançar `new AppError({ code: 'VALIDATION_ERROR', status: 400, message: 'Tipo de cadastro inválido.' })`.



### 5.3 Implementação de `register(tipo, payload)` em `src/services/adapters/mock/authMock.js`

* Executar dentro de `withDelay(...)` usando `readDb()`, `nextId(collection)` e `writeDb(nextDb)` sobre `mesaplus_v2_db_v1`.
* Mapear `tipo` → coleção (`usuario` → `usuarios`, `empresa` → `empresas`, `ong` → `ongs`); rejeitar `tipo` inválido com `AppError` 400.
* Normalizar antes da verificação e persistência: `nome.trim()`, `email.trim().toLowerCase()`, `telefone` via `unmaskDigits`, `cpf` via `unmaskDigits` (`usuario`), `cnpjMei` via `unmaskDigits` (`empresa`) e `endereco.trim()` (`empresa`).
* Verificar unicidade acumulando `fieldErrors` antes de gravar:
* **E-mail por perfil (`tipo + email`):** buscar `email.toLowerCase()` apenas na coleção correspondente a `tipo`. Se existir, definir `fieldErrors.email = 'Este e-mail já está cadastrado para este perfil.'`.
* **CPF (`usuario`):** se `cpf` já existir em `db.usuarios`, definir `fieldErrors.cpf = 'Este CPF já está cadastrado.'`.
* **CNPJ/MEI (`empresa`):** se `cnpjMei` já existir em `db.empresas`, definir `fieldErrors.cnpjMei = 'Este CNPJ/MEI já está cadastrado.'`.
* Havendo qualquer conflito em `fieldErrors`, lançar `new AppError({ code: 'CONFLICT', status: 409, message: 'Já existe um cadastro com os dados informados.', fieldErrors })`.


* Persistir novo registro com `id: nextId(collection)`, `tipo`, `foto: null`, `createdAt: now`, `updatedAt: now` e credencial de senha no mesmo formato lido por `authMock.login` (compatível com `seedData.js`).
* Retornar cópia sanitizada do registro **sem o campo `senha**` (e nunca criar sessão automaticamente no cadastro).



### 5.4 Contrato de `src/schemas/cadastroSchemas.js` e `PasswordInput`

* `cadastroSchemas.js` importa `nomeSchema`, `emailSchema`, `senhaSchema`, `telefoneSchema`, `cpfSchema`, `cnpjMeiSchema`, `enderecoSchema` de `./commonSchemas` e reexporta `getPasswordCriteria` de `./authSchemas` (sem duplicar regex de senha).
* Cada schema (`cadastroUsuarioSchema`, `cadastroEmpresaSchema`, `cadastroOngSchema`) inclui `confirmarSenha: z.string().min(1, 'Confirme sua senha.')` validado com `.refine((data) => data.senha === data.confirmarSenha, { path: ['confirmarSenha'], message: 'As senhas não coincidem.' })`.
* Antes de invocar `authService.register(tipo, payload)`, `CadastroPage` descarta `confirmarSenha` e envia `telefone`, `cpf` e `cnpjMei` apenas com dígitos (`unmaskDigits`).
* `PasswordInput` aceita `{ label, error, showCriteria = false, value, ...inputProps }`, utiliza `aria-invalid`, `aria-describedby` e botão `type="button"` com `aria-label` dinâmico (`"Mostrar senha"` / `"Ocultar senha"`), respeitando a assinatura exata retornada por `getPasswordCriteria` em `src/schemas/authSchemas.js`.



## 6. Regras de Negócio e Fluxos por Perfil

* **Público / Auth:**
* `/cadastro` e `/cadastro/:tipo` permanecem sob `PublicOnlyRoute` dentro de `AuthLayout`; usuários já autenticados são redirecionados automaticamente para `DEFAULT_ROUTE_BY_ROLE`.
* `HudCadastrosPage` (`/cadastro`) exibe 3 cartões de escolha (`Usuário / Pessoa Física`, `Empresa Doadora`, `ONG Beneficiária`) direcionando para `/cadastro/usuario`, `/cadastro/empresa` e `/cadastro/ong`, além de link para `/login`.
* Em `CadastroPage` (`/cadastro/:tipo`), se `:tipo` não for `'usuario' | 'empresa' | 'ong'` (incluindo o termo legado `'pessoa'`), redirecionar imediatamente com `<Navigate replace to="/cadastro"/>`.
* Ao alternar `:tipo` na URL, executar `reset()` do formulário para limpar campos e erros residuais; oferecer links para trocar o perfil (`/cadastro`) e para entrar (`/login`).
* No submit: desabilitar botão com feedback de carregamento; em `AppError` com `fieldErrors` (ex.: `409 CONFLICT`), propagar cada erro ao campo correspondente via `setError(field, { type: 'server', message })` e exibir `toast.error(err.message)`; no sucesso, exibir `toast.success('Cadastro realizado com sucesso! Faça login para continuar.')` e navegar imediatamente com `navigate('/login', { replace: true, state: { justRegistered: true, registeredEmail: payload.email, registeredTipo: tipo } })`.
* Contas recém-cadastradas podem autenticar-se imediatamente em `/login`; o mesmo e-mail pode ser cadastrado em perfis distintos, mas nunca repetido dentro do mesmo perfil.


* **Empresa (`/cadastro/empresa`):**
* Campos: `nome` (2–100 chars, sem exigência de inicial maiúscula), `email`, `telefone` (máscara `maskPhone`), `cnpjMei` (máscara `maskCNPJ` + validação de dígitos verificadores via `isValidCNPJ`), `endereco` (5–150 chars com letras), `senha` (`PasswordInput` com `showCriteria`) e `confirmarSenha` (`PasswordInput`).
* Impede duplicidade de `email` em `empresas` e de `cnpjMei` em `empresas` (`409` + `fieldErrors`).


* **ONG (`/cadastro/ong`):**
* Campos: `nome` (2–100 chars, sem exigência de inicial maiúscula), `email`, `telefone` (máscara `maskPhone`), `senha` (`PasswordInput` com `showCriteria`) e `confirmarSenha` (`PasswordInput`).
* Não exibe CPF, CNPJ ou endereço; impede duplicidade de `email` em `ongs` (`409` + `fieldErrors`).


* **Usuário (`/cadastro/usuario`):**
* Campos: `nome` (2–100 chars, sem exigência de inicial maiúscula), `email`, `telefone` (máscara `maskPhone`), `cpf` (máscara `maskCPF` + validação de dígitos verificadores via `isValidCPF`), `senha` (`PasswordInput` com `showCriteria`) e `confirmarSenha` (`PasswordInput`).
* Impede duplicidade de `email` em `usuarios` e de `cpf` em `usuarios` (`409` + `fieldErrors`).





## 7. Restrições (NÃO FAZER)

* Não editar ou importar arquivos de `legacy-src/`.
* Não acoplar mocks (`mockStorage` ou `seedData`) diretamente nos componentes; `CadastroPage` deve comunicar-se exclusivamente com `authService.register`.
* Não incluir referências, URLs, SDKs ou padrões da **Azure**.
* Não alterar a paleta visual, tipografia ou tokens definitivos do Design System (escopo exclusivo da Fase 09); usar apenas os tokens neutros já existentes em `src/styles/tokens.css`.
* Não criar páginas, componentes de domínio ou serviços das fases seguintes (`alimentosService`, `MeusAlimentosEmpresaPage`, `CadastrarAlimentoPage`, `CatalogoPage`, `MeuPerfilPage`, etc.).
* Não criar 3 páginas separadas de cadastro; manter a página unificada `CadastroPage` (`/cadastro/:tipo`).
* Não herdar travas legadas (`maxLength={15}` em nome de empresa, inicial maiúscula obrigatória, regex divergente de senha, `alert()` nativo ou `setTimeout(..., 2470)`).
* Não enviar `confirmarSenha` no payload de `authService.register` nem expor `senha` no retorno do serviço ou na sessão.



## 8. Critérios de Pronto e Validação no Antigravity

1. `npm run build` concluído sem erros ou avisos de resolução de imports.
2. Validação manual no navegador via `npm run dev`:
* Acessar `/cadastro` deslogado, conferir os 3 perfis e navegar para `/cadastro/usuario`, `/cadastro/empresa` e `/cadastro/ong`; acessar `/cadastro/invalido` e `/cadastro/pessoa` confirmando redirecionamento para `/cadastro`.
* Testar máscaras em tempo real de `telefone`, `cpf` e `cnpjMei`, validando rejeição de documentos com dígitos verificadores inválidos (ex.: `111.111.111-11`, `123.456.789-00`, `00.000.000/0000-00`, `11.222.333/0001-00`) e aceitação de CPF/CNPJ matematicamente válidos.
* Testar `PasswordInput`: alternância de visibilidade, atualização em tempo real dos critérios (10–14 chars, maiúscula, minúscula, caractere especial) e validação de `confirmarSenha`.
* Confirmar aceitação de nomes iniciando em minúscula e com mais de 15 caracteres (ex.: `"padaria artesanal do bairro"`).
* Realizar um cadastro completo em cada um dos 3 perfis (`usuario`, `empresa`, `ong`), confirmar toast de sucesso, redirecionamento imediato para `/login` e autenticação bem-sucedida com cada conta criada (verificando destino pós-login: `empresa` → `/app/empresa/alimentos`; `ong` e `usuario` → `/app/catalogo`).
* Validar unicidade: repetir e-mail no **mesmo perfil** (erro `409` inline em `email` + toast); reutilizar o **mesmo e-mail em perfil diferente** (cadastro aceito); repetir `cpf` em `usuario` e `cnpjMei` em `empresa` (erro `409` inline em `cpf` e `cnpjMei` + toast).
* Estando autenticado, tentar acessar `/cadastro` e `/cadastro/usuario` e confirmar bloqueio pelo `PublicOnlyRoute`.
* Confirmar que `LoginPage` e `RecuperarSenhaPage` (Fase 03) seguem operando normalmente sem regressões após adoção do `PasswordInput`.


3. Aplicar em `docs/STATUS.md` exatamente a atualização definida na Seção 9.



## 9. Atualização do `STATUS.md`

Ao concluir o build e a validação desta fase, o Antigravity deve atualizar `docs/STATUS.md` com:

* **Fase Atual:** Fase 05 — Gestão de Alimentos da Empresa (`docs/planos/05-gestao-alimentos-empresa.md`) — pronta para iniciar.
* **Marcar como concluído (`[x]`):**
* Componente reutilizável `PasswordInput` com toggle de visibilidade e feedback de critérios em tempo real
* Schemas de cadastro em `src/schemas/cadastroSchemas.js` reutilizando `commonSchemas` (`nomeSchema`, `senhaSchema`, CPF/CNPJ com dígitos verificadores) e `getPasswordCriteria`
* Método `register(tipo, payload)` em `authService`, `authMock` (com unicidade por `tipo + email`, `cpf` e `cnpjMei`, `AppError 409` e `fieldErrors`) e `authHttp`
* `HudCadastrosPage` (`/cadastro`) e `CadastroPage` unificada (`/cadastro/:tipo` para `usuario`, `empresa` e `ong`) conectadas ao `router.jsx`
* Validação ponta a ponta dos três cadastros, checagem de conflitos e login imediato das contas criadas


* **Última Entrega:** Criados `PasswordInput`, `cadastroSchemas.js`, `HudCadastrosPage` e `CadastroPage` unificada em `src/pages/auth/`; implementado `authService.register` nos adaptadores `authMock.js` e `authHttp.js` com normalização, validação real de CPF/CNPJ e garantia de unicidade por perfil e documento; rotas `/cadastro` e `/cadastro/:tipo` atualizadas em `src/router.jsx` e `PasswordInput` integrado às telas de autenticação.
* **Próximos Passos:** Iniciar a Fase 05 (`05-gestao-alimentos-empresa.md`) para implementar `alimentosService` (com recálculo dinâmico de validade vencida), `alimentoSchemas.js`, `ImageUpload`, `AlimentoForm`, `MeusAlimentosEmpresaPage`, `CadastrarAlimentoPage` e `AlimentoModal` em modo edição (`canEdit={true}`).
* **Pendências e Alertas:** Remover pendências referentes a placeholders de cadastro e validação de CPF/CNPJ; manter registro de que as rotas autenticadas de domínio (`/app/empresa/alimentos`, `/app/catalogo`, `/app/pedidos`, `/app/favoritos`, `/app/perfil` e `/app/sobre-nos`) seguem como placeholders para as Fases 05 a 08 e que o refinamento visual completo permanece reservado à Fase 09.