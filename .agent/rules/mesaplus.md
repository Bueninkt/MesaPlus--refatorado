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

## Atualização Automática do `docs/STATUS.md`
- Ao concluir qualquer fase, plano em `docs/planos/` ou atualização relevante na documentação, atualize `docs/STATUS.md` automaticamente antes de encerrar a tarefa (sem precisar de lembrete).
- Use `docs/ARQUITETURA.md` como referência do roadmap e mantenha sempre estas seções atualizadas:
  1. **Fase Atual:** indique a fase em execução ou a próxima fase pronta para iniciar.
  2. **Concluído:** marque com `[x]` tudo que já foi validado com `npm run build` sem erros.
  3. **Próximos Passos:** liste exatamente o próximo passo do roadmap em `docs/ARQUITETURA.md`.
  4. **Última Entrega:** resuma em 2 a 4 linhas os principais arquivos criados/alterados na última fase.
  5. **Pendências e Alertas:** remova o que já foi resolvido e registre apenas bloqueios ou decisões abertas.