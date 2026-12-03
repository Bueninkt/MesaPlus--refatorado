# Regras Permanentes — MesaPlus v2

## Contexto e Arquitetura
- Front-end web em React.js + Vite, hospedado na Vercel.
- Sem back-end real nesta fase: todos os dados devem passar por `src/services/` com adaptadores mockados (memória/localStorage).
- Estruturar contratos de dados limpos já pensados para futuro back-end Node.js (Render) + MySQL e mídias no padrão Cloudinary (`{ url, publicId }`).
- Perfis do sistema: `empresa`, `ong` e `usuario`, usando layouts e navegação unificados por papel (sem duplicar navbars ou páginas espelhadas).

## Proibições Absolutas (NUNCA FAZER)
- NUNCA editar, deletar ou importar arquivos diretamente de `legacy-src/` (usar apenas como referência de regra de negócio).
- NUNCA importar arquivos JSON de mock diretamente dentro de componentes React; sempre consumir via `src/services/`.
- NUNCA adicionar código, SDKs, URLs ou referências da Azure.
- Não criar novos ícones em PNG; usar `lucide-react` (preservar apenas logos oficiais do MesaPlus).

## Protocolo Obrigatório de Execução
1. Sempre trabalhar em modo de planejamento (Planning Mode) para novas fases: listar primeiro os arquivos que serão criados ou modificados em `src/` e aguardar aprovação antes de editar.
2. Ao finalizar qualquer entrega, rodar `npm run build` no terminal para garantir zero erros de compilação ou importação.
3. Ao concluir e validar cada etapa, atualizar `docs/STATUS.md` registrando o que foi feito, os arquivos principais criados/alterados e eventuais pendências.