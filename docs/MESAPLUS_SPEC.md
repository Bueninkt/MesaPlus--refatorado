# Especificação Técnica — Mesa+ (Legado `legacy-src`)

Documento de referência literal extraído de `legacy-src/router.jsx`, `legacy-src/pages/`, `legacy-src/components/navbar*` e verificações de sessão nas páginas autenticadas.

---

## 1. Mapa Completo de Rotas (`legacy-src/router.jsx`)

> **Observação arquitetural:** `legacy-src/router.jsx` declara todas as rotas diretamente dentro de `<Routes>` sem componente de guarda (`PrivateRoute`). A exigência de login é verificada no cliente dentro das próprias páginas via `localStorage.getItem("user")` (e `localStorage.getItem("userType")`).

### 1.1 Rotas Públicas / Registro (`RouteRegister`)

| Caminho | Componente / Arquivo | Exige Login? | Perfil que Acessa | Observações |
| --- | --- | --- | --- | --- |
| `/` | `LadingPage` (`./pages/Lading/Landing.jsx`) | Não | Público | Landing page com âncoras `#sobre-nos`, `#problema`, `#proximos-passos`, `#beneficios`. |
| `/login` | `LoginPage` (`./pages/Login/Login.jsx`) | Não | Público | Tela de autenticação para `pessoa`, `empresa` e `ong`. |
| `/hudCadastros` | `HudCadastrosPage` (`./pages/HudCadastros/HudCadastros.jsx`) | Não | Público | Hub de escolha de cadastro (`/cadastroPessoa`, `/cadastroEmpresa`, `/cadastroOng`). |
| `/cadastroPessoa` | `CadastroPessoaPage` (`./pages/CadastroPessoa/CadastroPessoa.jsx`) | Não | Público | Cadastro de usuário pessoa física. |
| `/cadastroEmpresa` | `CadastroEmpresaPage` (`./pages/CadastroEmpresa/CadastroEmpresa.jsx`) | Não | Público | Cadastro de empresa doadora. |
| `/cadastroOng` | `CadastroOngPage` (`./pages/CadastroOng/CadastroOng.jsx`) | Não | Público | Cadastro de ONG beneficiária. |
| `/recuperarSenhaParteEmail` | `RecuperarSenhaParteEmailPage` (`./pages/RecuperarSenhaParteEmail/RecuperarSenhaParteEmail.jsx`) | Não | Público | Etapa 1 da recuperação de senha (envio de código). |
| `/recuperarSenhaParteCodigo` | `RecuperarSenhaParteCodigoPage` (`./pages/RecuperarSenhaParteCodigo/RecuperarSenhaParteCodigo.jsx`) | Não (exige dados prévios no `localStorage`) | Público | Etapa 2; lê `localStorage.getItem("email")` e `localStorage.getItem("userType")`. |
| `/recuperarNovaSenha` | `RecuperarNovaSenhaPage` (`./pages/RecuperarNovaSenha/RecuperarNovaSenha.jsx`) | Não / Híbrido (exige `email` ou `id` + `tipo`/`userType` no `localStorage`) | Público (pós-código) ou Autenticado (`empresa`, `ong`, `pessoa` via tela de perfil) | Etapa 3 da recuperação e também destino do botão de alterar senha em `meuPerfilEmpresa`, `meuPerfilOng` e `meuPerfilUsuario`. |

### 1.2 Rotas de Empresa (`RouteEmpresa`)

| Caminho | Componente / Arquivo | Exige Login? | Perfil que Acessa | Observações |
| --- | --- | --- | --- | --- |
| `/cadastrarAlimentosEmpresa` | `CadastrarAlimentosEmpresaPage` (`./pagesEmpresa/cadastrarAlimentosEmpresa/cadastrarAlimentosEmpresa.jsx`) | Sim (`localStorage` `user` e `userType`; redireciona para `/login`) | `empresa` | Cadastro e gestão de alimentos da empresa. |
| `/meuPerfilEmpresa` | `MeuPerfilEmpresaPage` (`./pagesEmpresa/meuPerfilEmpresa/meuPerfilEmpresa.jsx`) | Sim (`localStorage` `user`; redireciona para `/login`) | `empresa` | Visualização/edição de perfil da empresa. |
| `/sobreNosEmpresa` | `SobreNosEmpresaPage` (`./pagesEmpresa/sobreNosEmpresa/sobreNosEmpresa.jsx`) | Área autenticada (destino pós-login de `empresa`; sem redirecionamento explícito para `/login` na própria página) | `empresa` | Página inicial pós-login quando `form.tipo === 'empresa'`. |

### 1.3 Rotas de ONG (`RouteOng`)

| Caminho | Componente / Arquivo | Exige Login? | Perfil que Acessa | Observações |
| --- | --- | --- | --- | --- |
| `/favoritosOng` | `FavoritosOngPage` (`./pagesOng/FavoritosOng/FavoritosOng.jsx`) | Sim (lê `localStorage` `user` e `userType`) | `ong` | Listagem de favoritos da ONG. |
| `/homeOng` | `HomeOngPage` (`./pagesOng/HomeOng/HomeOng.jsx`) | Área autenticada | `ong` | Página principal/catálogo da ONG. |
| `/meuPerfilOng` | `MeuPerfilOngPage` (`./pagesOng/MeuPerfilOng/meuPerfilOng.jsx`) | Sim (`localStorage` `user`; redireciona para `/login`) | `ong` | Visualização/edição de perfil da ONG. |
| `/meusAlimentosOng` | `MeusAlimentosOngPage` (`./pagesOng/MeusAlimentosOng/meusAlimentosOng.jsx`) | Sim (lê `localStorage` `user` e `userType`) | `ong` | Pedidos/alimentos da ONG. |
| `/sobreNosOng` | `SobreNosOngPage` (`./pagesOng/SobreNosOng/sobreNosOng.jsx`) | Área autenticada (destino pós-login de `ong`) | `ong` | Página inicial pós-login quando `form.tipo === 'ong'`. |

### 1.4 Rotas de Usuário / Pessoa (`RouteUsuarios`)

| Caminho | Componente / Arquivo | Exige Login? | Perfil que Acessa | Observações |
| --- | --- | --- | --- | --- |
| `/favoritosUsuario` | `FavoritosUsuarioPage` (`./pagesUsuario/FavoritosUsuario/FavoritosUsuario.jsx`) | Sim (lê `localStorage` `user` e `userType`) | `pessoa` | Listagem de favoritos do usuário. |
| `/homeUsuario` | `HomeUsuarioPage` (`./pagesUsuario/HomeUsuario/HomeUsuario.jsx`) | Área autenticada | `pessoa` | Página principal/catálogo do usuário. |
| `/meuPerfilUsuario` | `MeuPerfilUsuarioPage` (`./pagesUsuario/MeuPerfilUsuario/MeuPerfilUsuario.jsx`) | Sim (`localStorage` `user`; redireciona para `/login`) | `pessoa` | Visualização/edição de perfil do usuário. |
| `/meusAlimentosUsuario` | `MeusAlimentosUsuarioPage` (`./pagesUsuario/MeusAlimentosUsuario/MeusAlimentosUsuario.jsx`) | Sim (lê `localStorage` `user` e `userType`) | `pessoa` | Pedidos/alimentos do usuário. |
| `/sobreNosUsuario` | `SobreNosUsuarioPage` (`./pagesUsuario/sobreNosUsuario/sobreNosUsuario.jsx`) | Área autenticada (destino pós-login de `pessoa`) | `pessoa` | Página inicial pós-login quando `form.tipo === 'pessoa'`. |

---

## 2. Fluxo Completo de Login e Recuperação de Senha

> **Uso de Storage:** Nem o fluxo de login nem o de recuperação de senha utilizam `sessionStorage`. Toda a persistência é feita em `localStorage`.

### 2.1 Login (`legacy-src/pages/Login/Login.jsx`)

- **Estados do componente:**
  - `form`: `{ email: "", senha: "", tipo: "" }`
  - `errors`: `{}` (chaves possíveis: `email`, `senha`, `tipo`)
  - `showPwd`: `false` (booleano para alternar `type="password"` / `type="text"`)
  - `status`: `{ type: "", msg: "", loading: false }`
- **Campos e validações (`validateField`):**
  - `email`: `type="email"`, `maxLength={45}`, `required`, `inputMode="email"`, `autoComplete="email"`.
    - Obrigatório: `"Email é obrigatório."`
    - Regex: `/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/`
    - Mensagens específicas: `"Email deve conter um '@'."`, `"Formato de email inválido (ex: nome@dominio.com)."`, `"O domínio do email precisa de um ponto (ex: dominio.)."`, `"O final do domínio deve ter pelo menos 2 letras (ex: .com, .br)."`, `"Formato de email inválido."`
  - `senha`: `type={showPwd ? "text" : "password"}`, `minLength={10}`, `maxLength={14}`, `required`, `autoComplete="current-password"`.
    - Obrigatório: `"Senha é obrigatória."`
    - Maiúscula e minúscula: `!/(?=.*[A-Z])/.test(value) || !/(?=.*[a-z])/.test(value)` -> `"Deve conter uma letra maiúscula e uma minuscula"`
    - Tamanho: `value.length >= 15 || value.length <= 9` -> `"Senha no mínimo 10 caracteres."`
    - Caractere especial: `!/(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(value)` -> `"Deve conter um caractere especial."`
  - `tipo`: `<select name="tipo">`, `required`, opções: `""` (`"Escolha o Login"`), `"pessoa"` (`"Pessoa"`), `"empresa"` (`"Empresa"`), `"ong"` (`"ONG"`).
    - Obrigatório: `"Você precisa escolher um tipo de login."`
- **Requisição:**
  - `API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/v1/mesa-plus"`
  - Endpoint: `POST ${API_BASE}/login`
  - Headers: `{ "Content-Type": "application/json", Accept: "application/json" }`
  - Body enviado:
    ```json
    {
      "email": "String(form.email).trim()",
      "senha": "String(form.senha)",
      "tipo": "String(form.tipo)"
    }
    ```
- **Tratamento de resposta e erros:**
  - Se `!res.ok`: para status `404` ou `401` lança `"Email ou senha ou tipo incorretos."`; caso contrário usa `await res.text()` ou `"Falha no login. Tente novamente mais tarde."`.
  - Se `data.status && data.usuario`:
    - Grava no `localStorage`:
      - `localStorage.setItem("userType", form.tipo)`
      - `localStorage.setItem("user", JSON.stringify(data.usuario))`
    - Atualiza `status` para `{ type: "success", msg: "Login Realizado", loading: false }`.
    - Redireciona após `setTimeout(..., 2470)` com `navigate(destinationPath, { replace: true })`:
      - `'empresa'` -> `'/sobreNosEmpresa'`
      - `'pessoa'` -> `'/sobreNosUsuario'`
      - `'ong'` -> `'/sobreNosOng'`
      - `default` -> `'/login'`
- **Links auxiliares:**
  - `"Esqueci minha senha :("` -> `/recuperarSenhaParteEmail`
  - `"Cadastre-se"` -> `/hudCadastros`

### 2.2 Recuperação de Senha — Etapa 1: E-mail (`RecuperarSenhaParteEmail.jsx`)

- **Estados:**
  - `form`: `{ email: "", tipo: "" }`
  - `errors`: `{}`
  - `status`: `{ loading: false, error: "", success: "" }`
- **Campos e validações:**
  - `email`: `type="email"`, `required`, `inputMode="email"`, `autoComplete="email"` (mesma regex e regras de `Login.jsx`).
  - `tipo`: `<select name="tipo">`, `required`, opções: `""` (`"Escolha o Tipo"`), `"pessoa"`, `"empresa"`, `"ong"`.
- **Requisição:**
  - `axios.post("http://localhost:8080/v1/mesa-plus/enviar-codigo", { email: form.email, tipo: form.tipo })`
- **Dados salvos em `localStorage` no sucesso:**
  - `localStorage.setItem('email', form.email)`
  - `localStorage.setItem('userType', form.tipo)`
- **Redirecionamento:**
  - Após `2500ms`: `navigate("/recuperarSenhaParteCodigo")`

### 2.3 Recuperação de Senha — Etapa 2: Código (`RecuperarSenhaParteCodigo.jsx`)

- **Estados:**
  - `codigo`: `""`
  - `status`: `{ loading: false, error: "", success: "" }`
- **Campo e validação (`validateCode`):**
  - `codigo`: `type="text"`, `name="codigo"`, `inputMode="numeric"`, `pattern="\d*"`, `placeholder="Insira o código enviado"`, `required`, `maxLength={6}`.
  - Validação: se `!code` -> `"O campo de código é obrigatório."`
- **Leitura de `localStorage`:**
  - `const email = localStorage.getItem("email")`
  - `const tipo = localStorage.getItem("userType")`
  - Se `!email || !tipo`: exibe erro `"Sessão expirada. Por favor, volte e peça um novo código."`
- **Requisições (sequenciais):**
  1. `axios.post('http://localhost:8080/v1/mesa-plus/codigo-recuperacao', { email, tipo, codigo })`
  2. `axios.put('http://localhost:8080/v1/mesa-plus/apagar-codigo', { email, tipo })`
- **Dados salvos:** não grava novas chaves no `localStorage`/`sessionStorage`.
- **Redirecionamento:**
  - Após `2500ms`: `navigate("/recuperarNovaSenha")`
  - Link `"Reenviar Código"` -> `/recuperarSenhaParteEmail`

### 2.4 Recuperação de Senha — Etapa 3: Nova Senha (`RecuperarNovaSenha.jsx`)

- **Estados:**
  - `password`: `''` (input `name="novaSenha"`)
  - `confirmPassword`: `''` (input `name="confirmarSenha"`)
  - `showNova`: `false`, `showConf`: `false`
  - `validationCriteria`: `{ length: false, uppercase: false, lowercase: false, specialChar: false, match: false }`
  - `isLoading`: `false`
  - `apiMessage`: `{ type: '', text: '' }`
- **Validação em tempo real (`useEffect`):**
  - `length`: `password.length >= 10 && password.length <= 14`
  - `uppercase`: `/[A-Z]/.test(password)`
  - `lowercase`: `/[a-z]/.test(password)`
  - `specialChar`: `/[!@#$%^&*]/.test(password)`
  - `match`: `password !== '' && password === confirmPassword`
  - Campos HTML: `minLength={10}`, `maxLength={14}`, `required`, `autoComplete="new-password"`.
- **Leitura de `localStorage`:**
  - `userObj = JSON.parse(localStorage.getItem('user'))` (se existir)
  - `email = userObj?.email || localStorage.getItem('email')`
  - `id = userObj?.id || localStorage.getItem('id')`
  - `tipo = userObj?.tipo || userObj?.userType || localStorage.getItem('userType')`
  - Se `(!email && !id) || !tipo`: lança `"Sessão inválida. Por favor, faça login novamente."`
- **Requisição:**
  - `axios.put('http://localhost:8080/v1/mesa-plus/nova-senha/', payload, { headers: { 'Content-Type': 'application/json' } })`
  - `payload`:
    ```json
    {
      "senha": "password",
      "tipo": "tipo",
      "email": "email",
      "id": "id"
    }
    ```
- **Dados salvos:** não grava nem limpa `localStorage`/`sessionStorage`.
- **Redirecionamento:**
  - Após `2500ms`: `navigate('/login')`

---

## 3. Campos de Formulário, Máscaras e Validações dos Cadastros

Todos os três cadastros usam:
- `API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/v1/mesa-plus"`
- Estados: `form`, `errors`, `showPwd` (`false`), `status` (`{ type: "", msg: "", loading: false }`)
- Validação em tempo real no `onChange` / `handleMask`, e validação completa no `onSubmit` (se houver erros, define `status` com `"Por favor, corrija os campos inválidos."`).
- Pós-sucesso: define `status` como `{ type: "success", msg: "Cadastro feito com sucesso!", loading: false }`, limpa `form` e após `2470ms` navega com `navigate("/login", { replace: true, state: { justRegistered: true } })`.

### 3.1 `CadastroEmpresa` (`legacy-src/pages/CadastroEmpresa/CadastroEmpresa.jsx`)

- **Estado `form`:** `{ nome: "", email: "", senha: "", telefone: "", cnpj: "", endereco: "" }`
- **Endpoint:** `POST ${API_BASE}/empresa`
- **Payload JSON enviado:**
  - `nome`: `form.nome.trim()`
  - `email`: `form.email.trim()`
  - `senha`: `form.senha`
  - `telefone`: `form.telefone.replace(/\D/g, "")`
  - `cnpj_mei`: `form.cnpj.replace(/\D/g, "")`
  - `endereco`: `form.endereco.trim()`

| Campo (`name`) | Atributos HTML | Máscara | Validação (`validateField`) |
| --- | --- | --- | --- |
| `nome` | `type="text"`, `required`, `autoComplete="organization"`, `placeholder="insira primeiro nome"`, `maxLength={15}` | Nenhuma | Obrigatório (`"Nome é obrigatório."`); deve iniciar com maiúscula `/^[A-ZÀ-ÖØ-Þ]/` (`"O nome deve começar com letra maiúscula."`). |
| `email` | `type="email"`, `required`, `autoComplete="email"`, `inputMode="email"`, `maxLength={45}` | Nenhuma | Obrigatório (`"Email é obrigatório."`); regex `/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/`; checagens específicas de `@`, partes, `.` no domínio e TLD >= 2 letras. |
| `senha` | `type={showPwd ? "text" : "password"}`, `required`, `maxLength={14}`, `autoComplete="new-password"` | Nenhuma | Obrigatória (`"Senha é obrigatória."`); 1 maiúscula e 1 minúscula (`"Deve conter uma letra maiúscula e uma minúscula"`); tamanho 10–14 (`value.length >= 15 || value.length <= 9` -> `"Senha entre 10 e 14 caracteres."`); caractere especial `/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/` (`"Deve conter um caractere especial."`). |
| `telefone` | `type="tel"`, `required`, `inputMode="numeric"`, `maxLength={15}` | `maskPhone`: remove `\D`, limita a 11 dígitos; formata `(XX) XXXXX-XXXX` (>10 dígitos), `(XX) XXXX-XXXX` (>6), `(XX) X...` (>2), `(X...` (>0). | `phoneDigits = value.replace(/\D/g, "")`; se `phoneDigits.length < 10` -> `"Telefone deve ter 10 ou 11 dígitos."`. |
| `cnpj` | `type="text"`, `required`, `inputMode="numeric"`, `maxLength={18}` | `maskCNPJ`: remove `\D`, formata `XX.XXX.XXX/XXXX-XX` com `.slice(0, 18)`. | `cnpjDigits = value.replace(/\D/g, "")`; se `cnpjDigits.length !== 14` -> `"CNPJ/MEI deve ter 14 dígitos."`. |
| `endereco` | `type="text"`, `required`, `maxLength={170}`, `autoComplete="street-address"` | Nenhuma | Obrigatório (`!value || value.trim() === ""` -> `"Endereço é obrigatório."`); `value.length > 150` -> `"O endereço deve ter no máximo 150 caracteres."`; exige letras `/[a-zA-Z\u00C0-\u00FF]/` (`"O endereço deve conter o nome da rua ou bairro."`); `value.trim().length < 5` -> `"O endereço está muito curto."`. |

### 3.2 `CadastroOng` (`legacy-src/pages/CadastroOng/CadastroOng.jsx`)

- **Estado `form`:** `{ nome: "", email: "", senha: "", telefone: "" }`
- **Endpoint:** `POST ${API_BASE}/ong`
- **Payload JSON enviado:**
  - `nome`: `form.nome.trim()`
  - `email`: `form.email.trim()`
  - `senha`: `form.senha`
  - `telefone`: `form.telefone.replace(/\D/g, "")`

| Campo (`name`) | Atributos HTML | Máscara | Validação (`validateField`) |
| --- | --- | --- | --- |
| `nome` | `type="text"`, `required`, `autoComplete="organization"`, `maxLength={45}` | Nenhuma | Obrigatório (`"Nome da ONG é obrigatório."`); `/^[A-ZÀ-ÖØ-Þ]/` (`"O nome deve começar com letra maiúscula."`). |
| `email` | `type="email"`, `required`, `inputMode="email"`, `autoComplete="email"`, `maxLength={45}` | Nenhuma | Obrigatório (`"Email é obrigatório."`); regex `/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/` + checagens específicas de `@`, domínio e TLD. |
| `senha` | `type={showPwd ? "text" : "password"}`, `minLength={10}`, `maxLength={14}`, `required`, `autoComplete="new-password"` | Nenhuma | Obrigatória (`"Senha é obrigatória."`); 1 maiúscula e 1 minúscula (`"Deve conter uma letra maiúscula e uma minuscula"`); `value.length >= 15 || value.length <= 9` (`"Senha no mínimo 10 caracteres."`); caractere especial (`"Deve conter um caractere especial."`). |
| `telefone` | `type="tel"`, `required`, `inputMode="numeric"`, `maxLength={15}`, `autoComplete="tel"` | `maskPhone`: mesma máscara de 10/11 dígitos (`(XX) XXXXX-XXXX` / `(XX) XXXX-XXXX`). | `phoneDigits.length < 10` -> `"Telefone deve ter 10 ou 11 dígitos."`. |

### 3.3 `CadastroPessoa` (`legacy-src/pages/CadastroPessoa/CadastroPessoa.jsx`)

- **Estado `form`:** `{ nome: "", email: "", senha: "", telefone: "", cpf: "" }`
- **Endpoint:** `POST ${API_BASE}/usuario`
- **Payload JSON enviado:**
  - `nome`: `form.nome.trim()`
  - `email`: `form.email.trim()`
  - `senha`: `form.senha`
  - `cpf`: `form.cpf.replace(/\D/g, "")`
  - `telefone`: `form.telefone.replace(/\D/g, "")`

| Campo (`name`) | Atributos HTML | Máscara | Validação (`validateField`) |
| --- | --- | --- | --- |
| `nome` | `type="text"`, `required`, `autoComplete="name"`, `maxLength={45}` | Nenhuma | Obrigatório (`"Nome é obrigatório."`); `/^[A-ZÀ-ÖØ-Þ]/` (`"O nome deve começar com letra maiúscula."`). |
| `email` | `type="email"`, `required`, `autoComplete="email"`, `inputMode="email"`, `maxLength={45}` | Nenhuma | Obrigatório (`"Email é obrigatório."`); regex `/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/` + checagens específicas de `@`, domínio e TLD. |
| `senha` | `type={showPwd ? "text" : "password"}`, `required`, `minLength={10}`, `maxLength={14}`, `autoComplete="new-password"` | Nenhuma | Obrigatória (`"Senha é obrigatória."`); 1 maiúscula e 1 minúscula (`"Deve conter uma letra maiúscula e uma minuscula"`); `value.length >= 15 || value.length <= 9` (`"Senha no mínimo 10 caracteres."`); caractere especial (`"Deve conter um caractere especial."`). |
| `telefone` | `type="tel"`, `required`, `inputMode="numeric"`, `maxLength={15}` | `maskPhone`: mesma máscara de 10/11 dígitos (`(XX) XXXXX-XXXX` / `(XX) XXXX-XXXX`). | `phoneDigits.length < 10` -> `"Telefone deve ter 10 ou 11 dígitos."`. |
| `cpf` | `type="text"`, `required`, `inputMode="numeric"`, `maxLength={14}`, `autoComplete="off"` | `maskCPF`: remove `\D`, formata `XXX.XXX.XXX-XX` com `.slice(0, 14)`. | `cpfDigitsOnly = value.replace(/\D/g, "")`; se `cpfDigitsOnly.length !== 11` -> `"CPF deve ter 11 dígitos."` (validação de dígitos verificadores comentada no código). |

---

## 4. Comparativo das 6 Navbars Existentes

| Navbar | Arquivo | Onde é usada | Links de Menu (`links`) | Ações / Logo / Título |
| --- | --- | --- | --- | --- |
| `Navbar` | `legacy-src/components/navbar/navbar.jsx` | `LandingPage` (`/`) | `Sobre Nós` (`/#sobre-nos`), `Problema` (`/#problema`), `Próximos Passos` (`/#proximos-passos`), `Benefícios` (`/#beneficios`) | Botões: `Entrar` (`/login`) e `Cadastrar-se` (`/hudCadastros`). Sem logo na navbar. |
| `navbarHud` | `legacy-src/components/navbar/navbarHud.jsx` | `HudCadastrosPage` (`/hudCadastros`) | Nenhum menu de links | Logo `Mesa+` -> `/`; título central `<h1>Hud de Cadastro</h1>`; botão `Entrar` -> `/login`. |
| `navbarRegister` | `legacy-src/components/navbar/navbarRegister.jsx` | `CadastroEmpresa`, `CadastroOng`, `CadastroPessoa`, `RecuperarSenhaParteEmail`, `RecuperarSenhaParteCodigo`, `RecuperarNovaSenha` | Nenhum menu de links | Logo `Mesa+` -> `/`; botão `Entrar` -> `/login`. (Sem título `Hud de Cadastro`). |
| `NavbarEmpresa` | `legacy-src/components/navbarEmpresa/navbarEmpresa.jsx` | Páginas de Empresa | `Meu Perfil` (`/meuPerfilEmpresa`), `Cadastrar Alimentos` (`/cadastrarAlimentosEmpresa`) | Sem logo e sem botões de ação (`Entrar`/`Sair`). |
| `NavbarOng` | `legacy-src/components/navbarOng/navbarOng.jsx` | Páginas de ONG | `Home` (`/homeOng`), `Meu Perfil` (`/meuPerfilOng`), `Meus Pedidos` (`/meusAlimentosOng`), `Favoritos` (`/favoritosOng`) | Sem logo e sem botões de ação (`Entrar`/`Sair`). |
| `NavbarUsuario` | `legacy-src/components/navbarUsuario/navbarUsuario.jsx` | Páginas de Usuário (`pessoa`) | `Home` (`/homeUsuario`), `Meu Perfil` (`/meuPerfilUsuario`), `Meus Pedidos` (`/meusAlimentosUsuario`), `Favoritos` (`/favoritosUsuario`) | Mesma estrutura de `NavbarOng`, mudando apenas os destinos de `*Ong` para `*Usuario`. |


---

## 5. Estrutura das Entidades (Campos e Tipos Inferidos)

Extraído literalmente dos `fetch`/`axios`, payloads e `useState` em `legacy-src/components/` e `legacy-src/pagesEmpresa/`.

### 5.1 Entidade `Alimento`

- **Payload de criação (`POST http://localhost:8080/v1/mesa-plus/alimentos` em `cadastrarAlimentosEmpresa.jsx`):**
  - `nome`: `string`
  - `data_de_validade`: `string` (`YYYY-MM-DD`)
  - `descricao`: `string`
  - `imagem`: `string` (URL pública no Azure Blob Storage)
  - `id_empresa`: `number`
  - `categorias`: `Array<{ id: number }>`
  - `peso`: `number`
  - `id_tipo_peso`: `number | null`
  - `quantidade`: `number` (inteiro)
- **Payload de edição (`PUT http://localhost:8080/v1/mesa-plus/alimento/${id}` em `modalAlimento.jsx`):**
  - `nome`: `string`
  - `quantidade`: `number`
  - `peso`: `number`
  - `id_tipo_peso`: `number | null`
  - `data_de_validade`: `string` (`YYYY-MM-DD`)
  - `descricao`: `string`
  - `imagem`: `string`
- **Objeto retornado pela API (`GET /alimento/${id}`, `GET /empresaAlimento/${id}`, `AlimentoCard.jsx`, `modalAlimento.jsx`):**
  - `id`: `number` (ou `id_alimento`: `number`)
  - `nome`: `string` (ou `nome_alimento`: `string` em `AlimentoCard.jsx`)
  - `data_de_validade`: `string` (ISO 8601, ex. `YYYY-MM-DDTHH:mm:ss...`)
  - `descricao`: `string`
  - `imagem`: `string` (URL)
  - `quantidade`: `number` (ou `quantidade_pedido`: `number` quando exibido em `AlimentoCard.jsx`)
  - `peso`: `number`
  - `id_empresa`: `number`
  - `empresa`: `{ nome: string, foto?: string, logo_url?: string }` (ou campos planos `nome_empresa?: string`, `foto_empresa?: string`)
  - `categorias`: `Array<{ id?: number, nome: string }>`
  - `tipoPeso`: `Array<{ id: number, tipo: string }>` (usado como `alimentoCompleto.tipoPeso[0]`)
  - `id_pedido`: `number` (opcional; usado em `AlimentoCard.jsx` no `handleDelete` quando em contexto de pedido)

### 5.2 Entidade `Empresa`

- **Objeto retornado pela API (`GET /empresa`, `GET /empresa/${id}`, `carrosselEmpresa.jsx`, `empresaCard.jsx`, `modalCarrosselEmpresa.jsx`, `meuPerfilEmpresa.jsx`):**
  - `id`: `number`
  - `nome`: `string` (ou `nome_empresa`: `string` em `EmpresaCard.jsx`)
  - `email`: `string`
  - `senha`: `string` (hash retornado em `GET /empresa/${id}`)
  - `telefone`: `string` (apenas dígitos no banco; mascarado na UI)
  - `cnpj_mei`: `string` (14 dígitos no banco; mascarado na UI)
  - `endereco`: `string | null`
  - `foto`: `string` (URL; `EmpresaCard.jsx` também aceita `foto_empresa`, `AlimentoCard`/`ModalAlimento` aceitam `logo_url`)
  - `id_favorito`: `number` (opcional; usado em `EmpresaCard.jsx` para remover favorito)
- **Payload de atualização de perfil (`PUT http://localhost:8080/v1/mesa-plus/empresa/${idEmpresa}` em `meuPerfilEmpresa.jsx`):**
  - `nome`: `string`
  - `email`: `string`
  - `telefone`: `string` (somente dígitos)
  - `endereco`: `string | null`
  - `foto`: `string`
  - `senha`: `string` (enviado apenas se `formData.senha !== originalPasswordHash`)

### 5.3 Entidades `Categoria`, `TipoPeso` e `Filtro`

- **`Categoria` (`GET http://localhost:8080/v1/mesa-plus/categoria` -> `data.categorias`):**
  - `id`: `number`
  - `nome`: `string`
- **`TipoPeso` (`GET http://localhost:8080/v1/mesa-plus/tipoPeso` -> `data.tipos`):**
  - `id`: `number`
  - `tipo`: `string`
- **Objeto emitido por `Filtrar` via `onFilterChange` (`filtrar.jsx`):**
  - `categoriaId`: `number | null`
  - `empresaId`: `number | null`
  - `dataVencimento`: `string` (`YYYY-MM-DD` ou `''`)

### 5.4 Entidade `Reserva / Pedido` e `Favorito`

- **Payload de criação de pedido/reserva (`POST http://localhost:8080/v1/mesa-plus/pedidoUsuario` em `modalAlimento.jsx`):**
  - Para `userType === 'pessoa'`: `{ id_usuario: number, id_alimento: number, quantidade: number }`
  - Para `userType === 'ong'`: `{ id_ong: number, id_alimento: number, quantidade: number }`
  - Sucesso esperado: `response.data.status_code === 201 || response.data.status_code === 200`
- **Payload de favoritar empresa (`POST http://localhost:8080/v1/mesa-plus/favoritoUser` em `modalCarrosselEmpresa.jsx`):**
  - Para `userType === 'pessoa'`: `{ id_usuario: number, id_empresa: number }`
  - Para `userType === 'ong'`: `{ id_ong: number, id_empresa: number }`

---

## 6. Regras de Negócio dos Componentes e Páginas da Empresa

### 6.1 `cadastrarAlimentosEmpresa.jsx`

- **Autenticação na entrada (`useEffect`):**
  - Exige `localStorage.getItem("user")` e `localStorage.getItem("userType") === 'empresa'` com `usuario.id`. Caso contrário, limpa `localStorage` (quando inválido/erro) e redireciona para `/login`.
- **Carregamento inicial:**
  - `GET /categoria` -> `listaCategorias`
  - `GET /tipoPeso` -> `listaTiposPeso`
- **Campos, restrições de digitação e validações (`validateField`):**
  - `nome`: remove dígitos em tempo real (`replace(/\d/g, '')`), `maxLength={30}`. Obrigatório (`"Nome é obrigatório."`), mínimo 2 caracteres (`"Nome deve ter pelo menos 2 caracteres."`).
  - `dataDeValidade`: `<input type="date">`. Obrigatória; compara `new Date(year, month - 1, day) < today` (com `today.setHours(0, 0, 0, 0)`), erro `"A data de validade não pode ser no passado."`.
  - `peso`: `<input type="number">`, limitado a 8 caracteres no `onChange`. Obrigatório, numérico e `> 0`.
  - `idTipoPeso`: select customizado (`isTipoPesoOpen`, `tipoPesoInteracted`). Obrigatório (`"Tipo de peso é obrigatório."`).
  - `quantidade`: `<input type="number" step="1">`, remove não-dígitos (`replace(/[^0-9]/g, '')`), máximo 8 dígitos. Obrigatória, numérica, `Number.isInteger(numQtde)` e `> 0`.
  - `descricao`: `<textarea maxLength={500}>`. Obrigatória, mínimo 10 caracteres.
  - `imagem`: obrigatória (`"A foto é obrigatória."`), `accept="image/png, image/jpeg, image/webp"`.
  - `categorias`: checkboxes múltiplos (`selectedCategorias`); ao menos 1 selecionada (`"Selecione ao menos uma categoria."`).
- **Upload de imagem (`handleFileChange`):**
  - Faz preview local imediato via `FileReader.readAsDataURL(file)`.
  - Envia imediatamente ao selecionar o arquivo via `uploadParaAzure(file, idEmpresa)` (sem esperar o submit).
  - Durante o upload (`isUploading === true`), o dropzone fica com `cursor: 'progress'` e o botão `Cadastrar` fica `disabled` com texto `'Aguarde...'`.
  - Botão remover (`handleRemovePreview`) limpa `previewUrl`, `imagem`, `fileInputRef.current.value` e seta erro `"A foto é obrigatória."`.
- **Submissão (`handleSubmit`):**
  - Bloqueia se `!idEmpresa`, se `!handleValidation()` (`"Por favor, corrija os erros no formulário."`) ou se `isUploading` (`"Por favor, aguarde o envio da imagem terminar."`).
  - Envia `POST /alimentos`; se `response.status === 200`, exibe `'Alimento cadastrado com sucesso!'` e reseta todos os estados do formulário e erros.

### 6.2 `modalAlimento.jsx`

- **Props:** `alimento` (`alimentoBase`), `onClose`, `isPedidoPage = false`, `inline = false`, `canEdit = false`, `onUpdateSuccess`.
- **Carregamento (`useEffect`):**
  - Busca `idParaBuscar = alimentoBase?.id || alimentoBase?.id_alimento`.
  - `GET http://localhost:8080/v1/mesa-plus/alimento/${idParaBuscar}`; espera `response.data.status_code === 200` e `response.data.alimento[0]`.
- **Formatação e exibição:**
  - `formatarDataModal`: converte `YYYY-MM-DDTHH...` para `DD/MM/YYYY`.
  - `pesoCompleto`: `${alimentoCompleto.peso || 'N/A'} ${tipoPesoNome}` onde `tipoPesoNome` vem de `alimentoCompleto.tipoPeso[0].tipo`.
  - Tags de categoria: `alimentoCompleto.categorias` (ou `'N/C'` se vazio).
- **Ações de Reserva / Carrinho (modo visualização, quando `!isEditing && !isPedidoPage && !canEdit`):**
  - Controles de quantidade (`quantidadeSelecionada`, inicia em `1`):
    - `handleDecrement` (`-`): desabilitado se `quantidadeSelecionada === 1`.
    - `handleIncrement` (`+`): desabilitado se `quantidadeSelecionada === quantidadeDisponivel` (`alimentoCompleto?.quantidade || 0`).
  - Botão `Adicionar` (`handleAddToCart`):
    - Verifica `localStorage` (`user` e `userType === 'pessoa' || 'ong'`).
    - Envia `POST /pedidoUsuario`.
    - No sucesso (`status_code === 201 || 200`), exibe `alert("Alimento adicionado com sucesso!")` e redireciona para `/meusAlimentosUsuario` (`pessoa`) ou `/MeusAlimentosOng` (`ong`).
- **Ações de Edição (quando `canEdit === true`, ex.: em `meuPerfilEmpresa.jsx`):**
  - Botão `✏️ Editar` (`handleEditClick`): popula `editFormData` (`nome`, `quantidade`, `peso`, `id_tipo_peso`, `data_de_validade` cortado em `'T'`, `descricao`, `imagem`), `previewUrl` e ativa `isEditing`.
  - Restrições em `handleInputChange`: `nome` remove dígitos e limita a 30 chars; `quantidade` apenas dígitos até 5 chars; `peso` bloqueia > 5 chars; `descricao` limita a 500 chars. Valida com `validateField` (mesmas regras de `cadastrarAlimentosEmpresa`, exceto `idTipoPeso` e `categorias` que não são editados no modal).
  - Foto na edição (`handleFileChange`): apenas cria preview local com `URL.createObjectURL(file)` e guarda em `selectedFile`; o upload para Azure só ocorre no `handleSave`.
  - Botão `Salvar Alterações` (`handleSave`): valida `editFormData` (exceto `imagem`), faz upload para Azure se `selectedFile` existir, envia `PUT /alimento/${alimentoCompleto.id}` com `quantidade` e `peso` convertidos para `Number`. Se `response.status === 200`, atualiza `alimentoCompleto` e chama `onUpdateSuccess()`.
  - Botão `Cancelar` (`handleCancelEdit`): sai do modo edição e limpa `selectedFile` e `formErrors`.

### 6.3 `modalCarrosselEmpresa.jsx`

- **Props:** `isOpen`, `onClose`, `empresaId`, `ocultarFavorito = false`.
- **Carregamento (`useEffect` quando `isOpen && empresaId`):**
  - Reseta `alimentos`, `currentPage = 1`, `isFavorited = false`, `selectedAlimento = null`.
  - `GET /empresa/${empresaId}` -> popula `empresa`.
  - `GET /empresaAlimento/${empresaId}` -> popula `alimentos` a partir de `dataAlimentos.resultFiltro`.
- **Paginação interna:**
  - `ITEMS_PER_PAGE = 2`; calcula `currentAlimentos` com `slice` e `totalPages = Math.ceil(alimentos.length / 2)`.
- **Exibição e máscaras:**
  - Mascara `telefone` (`maskPhone`) e `cnpj_mei` (`maskCNPJ`).
  - Exibe `endereco` ou `"Não informado"`.
- **Ações dos botões:**
  - Botão fechar (`&times;`) e clique no overlay chamam `onClose`.
  - Botão favoritar (`btn-favorito`, oculto se `ocultarFavorito === true`): verifica `localStorage` (`user` e `userType === 'pessoa' | 'ong'`), envia `POST /favoritoUser` com `id_usuario` ou `id_ong` + `id_empresa`. No sucesso (`200`/`201`), marca `isFavorited = true`, exibe `alert("Favoritado com sucesso!")` e navega para `/favoritosUsuario` ou `/favoritosOng`.
  - Clique em um `AlimentoCard`: define `selectedAlimento`, adiciona classe `'expanded'` ao modal e abre o painel lateral direito (`right-panel-alimento open`) com `<ModalAlimento inline={true} />`.

### 6.4 `filtrar.jsx`

- **Carregamento inicial (`useEffect`):**
  - `GET /categoria` -> `listaCategorias`
  - `GET /empresa` -> `listaEmpresas`
- **Seções sanfona (`secaoAberta`):** `'categoria'`, `'data'`, `'empresa'` (apenas uma aberta por vez; clicar na mesma fecha).
- **Regra de exclusividade mútua entre filtros:**
  - Os três filtros são **mutuamente exclusivos**: ao selecionar uma categoria (`handleCategoriaChange`), limpa `empresaAtivaId = null` e `dataVencimento = ''`; ao selecionar uma empresa (`handleEmpresaChange`), limpa `categoriaAtiva = null` e `dataVencimento = ''`; ao selecionar uma data (`handleDataChange`), limpa `categoriaAtiva = null` e `empresaAtivaId = null`.
  - Clicar no mesmo radio button de categoria ou empresa já ativo desmarca o filtro (toggle para `null`).
  - Cada seção exibe um botão `"Limpar filtro"` quando seu respectivo filtro está ativo.
- **Emissão de estado:** sempre que `categoriaAtiva`, `dataVencimento` ou `empresaAtivaId` mudam, chama `onFilterChange({ categoriaId: categoriaAtiva, empresaId: empresaAtivaId, dataVencimento })`.

---

## 7. Referências a Serviços Externos

| Serviço / Recurso Externo | Onde é Referenciado | Detalhes Literais |
| --- | --- | --- |
| **Azure Blob Storage** | `cadastrarAlimentosEmpresa.jsx`, `modalAlimento.jsx`, `meuPerfilEmpresa.jsx` | Conta `AZURE_ACCOUNT = 'mesaplustcc'`, container `AZURE_CONTAINER = 'fotos'`, `SAS_TOKEN = 'sp=racwdl&st=2025-10-23T12:41:46Z&se=2025-12-16T13:00:00Z&sv=2024-11-04&sr=c&sig=...'` hardcoded no frontend. Upload via `fetch` `PUT` com header `'x-ms-blob-type': 'BlockBlob'` e `'Content-Type': file.type`. |
| **Image2URL (imagem padrão)** | `meuPerfilEmpresa.jsx` | Constante `URL_FOTO_PADRAO = "https://image2url.com/images/1763934555658-3e67f304-f96e-416b-a98f-12ef5a4fbe50.png"` usada como fallback e ao clicar em "Remover" foto da empresa. |
| **IA / Visão Computacional / IoT (`ia.png`)** | `mainInicial.jsx` (e `landing.jsx`) | Apenas menção institucional estática na seção `#proximos-passos` (etapa 02 `"Adicionar IOT"` com ícone `../../assets/icons/ia.png`: *"Implementar IA para verificar validades via câmera..."*). Sem integração funcional ou chamada de API. |
| **ViaCEP, Mapas, WhatsApp** | — | Nenhuma referência encontrada em `legacy-src/components/` ou `legacy-src/pagesEmpresa/`. |


---

## 8. Comparação ONG vs. Usuário, Ações de Perfil e Pendências do Legado

### 8.1 Comparação Página por Página: Perfil ONG (`pagesOng/`) vs. Perfil Usuário (`pagesUsuario/`)

| Página | O que é IDÊNTICO | O que é EXCLUSIVO de cada perfil |
| --- | --- | --- |
| **Home** (`homeOng.jsx` / `homeUsuario.jsx`) | `ITEMS_PER_PAGE = 4`; mesmos endpoints (`GET /alimentos`, `/empresaAlimento/${empresaID}`, `/filtroCat/${categoriaID}`, `/filtroData?data=${dd-mm-yyyy}`); mesma normalização de `data.resultFiltro`; mesmos componentes `<Filtrar />`, `<CarrosselEmpresa />`, `<AlimentoCard />`, `<Paginacao />`, `<ModalAlimento />`; mesma paginação e abertura de modal. | **ONG:** `<NavbarOng />`, classes `home-ong-*`.<br>**Usuário:** `<NavbarUsuario />`, classes `home-usuario-*`. |
| **Favoritos** (`favoritosOng.jsx` / `favoritosUsuario.jsx`) | `ITEMS_PER_PAGE = 6`; `<EmpresaCard />`, `<Paginacao />`, `<ModalCarrosselEmpresa ocultarFavorito={true} />`; `DELETE /favorito/${idFavorito}`; tratamento de `404` como lista vazia; textos e `alert`s idênticos. | **ONG:** `<NavbarOng />`, checa `userType !== 'ong'`, busca `GET /favorito?id_ong=${usuario.id}`, classes `*-ong`.<br>**Usuário:** `<NavbarUsuario />`, checa `userType !== 'pessoa'`, busca `GET /favorito?id_usuario=${usuario.id}`, classes sem sufixo. |
| **Meus Alimentos** (`meusAlimentosOng.jsx` / `meusAlimentosUsuario.jsx`) | `ITEMS_PER_PAGE = 4`; `<AlimentoCard />`, `<Paginacao />`, `<ModalAlimento />`; `DELETE /pedido/${idPedido}`; ajuste de `currentPage` após exclusão; `handleCardClick` mapeando `{ id: alimento.id_alimento, ...alimento }`. | **ONG:** `<NavbarOng />`, checa `userType !== 'ong'` (`"ONG não autenticada."`), busca `GET /pedido?id_ong=${usuario.id}`, classes `home-ong-*`, prop `<ModalAlimento auto isPedidoPage={true} />`.<br>**Usuário:** `<NavbarUsuario />`, checa `userType !== 'pessoa'` (`"Usuário não autenticado."`), busca `GET /pedido?id_usuario=${usuario.id}`, classes `home-usuario-*`, prop `<ModalAlimento isPedidoPage={true} />`. |
| **Meu Perfil** (`meuPerfilOng.jsx` / `meuPerfilUsuario.jsx`) | Upload para Azure (`mesaplustcc`/`fotos`), `URL_FOTO_PADRAO`, `handleRemovePhoto`, `handleCancel`, `handleUpdate` (envia `senha: ""` no `PUT` e atualiza `localStorage` `user`), card `"Atualizar Senha"` -> `/recuperarNovaSenha`, `maskPhone`, `validateField` (`nome`, `email`, `telefone`), botões `Editar Perfil`, `Cancelar`, `Atualizar`, `Alterar`/`Remover` foto. | **ONG:** `<NavbarOng />`, `GET /ong/${user.id}`, `PUT /ong/${idOng}`, blob `ong_${idUsuario}_...`, `nome` limitado a `18` chars, título `"Dados de contato:"`, saudação fallback `'ONG'`, **sem campo CPF/CNPJ**.<br>**Usuário:** `<NavbarUsuario />`, `GET /usuario/${user.id}`, `PUT /usuario/${idUsuario}`, blob `user_${idUsuario}_...`, `nome` limitado a `50` chars, título `"Dados da conta:"`, saudação fallback `'usuário'`, **exibe campo `CPF` (somente leitura, mascarado com `maskCPF`)**. |
| **Sobre Nós** (`sobreNosOng.jsx` / `sobreNosUsuario.jsx`) | Ambos renderizam apenas `<Main />` (`mainInicial.jsx`). | **ONG:** `<NavbarOng />`.<br>**Usuário:** `<NavbarUsuario />`. |

---

### 8.2 Campos Editáveis e Ações nos Perfis (Empresa, ONG e Usuário)

| Perfil | Campos Editáveis | Campos Somente Leitura / Especiais | Ações Disponíveis |
| --- | --- | --- | --- |
| **Empresa** (`meuPerfilEmpresa.jsx`) | `nome` (máx. 18), `endereco`, `email` (máx. 45), `telefone` (másc. `maskPhone`), `foto` (upload Azure ou reset para `URL_FOTO_PADRAO`). | `cnpj` (`disabled={true}`, másc. `maskCNPJ`); `senha` (link `"Atualizar senha"` -> `/recuperarNovaSenha`). | `Editar Perfil`, `Alterar` foto, `Remover` foto, `Cancelar`, `Atualizar` (`PUT /empresa/${idEmpresa}`), listar `"Meus Alimentos Cadastrados"` (`ITEMS_PER_PAGE = 2`), excluir alimento (`DELETE /alimento/${idAlimento}`), abrir `<ModalAlimento canEdit={true} isPedidoPage={true} />` para editar alimento (`PUT /alimento/${id}`). |
| **ONG** (`meuPerfilOng.jsx`) | `nome` (máx. 18), `email` (máx. 45), `telefone` (másc. `maskPhone`), `foto` (upload Azure ou reset para `URL_FOTO_PADRAO`). | `senha` (card `"Atualizar Senha"` -> `/recuperarNovaSenha`). | `Editar Perfil`, `Alterar` foto, `Remover` foto, `Cancelar`, `Atualizar` (`PUT /ong/${idOng}`). |
| **Usuário** (`meuPerfilUsuario.jsx`) | `nome` (máx. 50), `email` (máx. 45), `telefone` (másc. `maskPhone`), `foto` (upload Azure ou reset para `URL_FOTO_PADRAO`). | `cpf` (exibido como texto, másc. `maskCPF`); `senha` (card `"Atualizar Senha"` -> `/recuperarNovaSenha`). | `Editar Perfil`, `Alterar` foto, `Remover` foto, `Cancelar`, `Atualizar` (`PUT /usuario/${idUsuario}`). |

---

### 8.3 Bugs Óbvios, Dados Hardcoded e Pendências Inacabadas do Legado

1. **Dados hardcoded:**
   - Base URL `http://localhost:8080/v1/mesa-plus/...` hardcoded em quase toda a aplicação (apenas `Login.jsx` e os 3 `Cadastro*.jsx` usam `import.meta.env.VITE_API_URL || ...`).
   - Credencial Azure `SAS_TOKEN` (`mesaplustcc` / container `fotos`, expirado em `2025-12-16T13:00:00Z`) hardcoded no frontend em 5 arquivos (`cadastrarAlimentosEmpresa.jsx`, `modalAlimento.jsx`, `meuPerfilEmpresa.jsx`, `meuPerfilOng.jsx`, `meuPerfilUsuario.jsx`).
   - `URL_FOTO_PADRAO` (`https://image2url.com/...`) hardcoded nos 3 arquivos de perfil.
2. **Bugs e inconsistências de código:**
   - **Redirect quebrado em `modalAlimento.jsx` (linha 150):** para `userType === 'ong'`, redireciona para `'/MeusAlimentosOng'` (`M` maiúsculo), mas a rota registrada em `router.jsx` é `'/meusAlimentosOng'`.
   - **Prop inválida em `meusAlimentosOng.jsx` (linha 167):** `<ModalAlimento ... auto isPedidoPage={true} />` passa `auto` sem uso no componente.
   - **Erro mascarado em `meusAlimentosOng.jsx` e `meusAlimentosUsuario.jsx`:** quando `error` ocorre no `fetch`, `renderContent()` exibe `"Você ainda não adicionou nenhum alimento."` em vez da mensagem de erro.
   - **`PUT` de perfil enviando `senha: ""`:** `meuPerfilOng.jsx` e `meuPerfilUsuario.jsx` enviam `senha: ""` no payload de atualização e gravam isso no `localStorage` (`user`).
   - **Mensagens/regras divergentes de validação:**
     - Senha exige 10–14 caracteres, mas `Login.jsx`, `CadastroOng.jsx` e `CadastroPessoa.jsx` exibem apenas `"Senha no mínimo 10 caracteres."` (omitindo o máximo de 14).
     - `RecuperarNovaSenha.jsx` aceita apenas `/[!@#$%^&*]/`, enquanto `Login.jsx` e `Cadastro*.jsx` aceitam `/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/`.
     - `CadastroEmpresa.jsx` tem `maxLength={15}` em `nome` e `maxLength={170}` em `endereco` (mas `validateField` rejeita `> 150`), enquanto `meuPerfilEmpresa.jsx` permite `nome` até `18` caracteres.
   - **Variáveis invertidas em `cadastrarAlimentosEmpresa.jsx` (linhas 39-40):** `const [day, month, year] = value.split('-').map(Number); const localSelectedDate = new Date(day, month - 1, year);` (funciona porque o input `date` retorna `YYYY-MM-DD`, mas os nomes estão invertidos).
   - **Reload completo da página em `meuPerfilEmpresa.jsx` (linha 610):** `onUpdateSuccess={() => { window.location.reload(); }}`.
   - **Case-sensitivity em imports (`router.jsx` vs disco):** `router.jsx` importa `./pages/Lading/Landing.jsx`, `./pagesOng/HomeOng/HomeOng.jsx`, `./pagesOng/MeuPerfilOng/meuPerfilOng.jsx`, `./pagesOng/MeusAlimentosOng/meusAlimentosOng.jsx`, `./pagesOng/SobreNosOng/sobreNosOng.jsx`, `./pagesUsuario/HomeUsuario/HomeUsuario.jsx`, `./pagesUsuario/MeusAlimentosUsuario/MeusAlimentosUsuario.jsx` (no disco estão em minúsculo/camelCase, o que falha em sistemas case-sensitive como Linux).
3. **Pendências inacabadas:**
   - **Sem guarda de rotas no `router.jsx`** e **sem botão de Logout** nas 3 navbars autenticadas (`navbarEmpresa.jsx`, `navbarOng.jsx`, `navbarUsuario.jsx`).
   - **Validação de CPF comentada** em `CadastroPessoa.jsx` (`// return validateCPF(value);` — checa apenas 11 dígitos).
   - **Filtros não combináveis** em `filtrar.jsx` (categoria, empresa e data de validade são mutuamente exclusivos).
   - **Seção de IA/IoT (`ia.png`)** em `mainInicial.jsx`/`landing.jsx` é apenas texto institucional sem funcionalidade implementada.
