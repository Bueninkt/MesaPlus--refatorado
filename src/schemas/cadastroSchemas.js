import { z } from 'zod';
import {
  cnpjMeiSchema,
  cpfSchema,
  emailSchema,
  enderecoSchema,
  nomeSchema,
  senhaSchema,
  telefoneSchema,
} from './commonSchemas';

export { getPasswordCriteria } from './authSchemas';

const baseCadastroFields = {
  nome: nomeSchema,
  email: emailSchema,
  telefone: telefoneSchema,
  senha: z.string().min(1, 'A senha é obrigatória.').pipe(senhaSchema),
  confirmarSenha: z.string().min(1, 'Confirme sua senha.'),
};

function withConfirmPasswordRefine(schema) {
  return schema.refine((data) => data.senha === data.confirmarSenha, {
    path: ['confirmarSenha'],
    message: 'As senhas não coincidem.',
  });
}

export const cadastroUsuarioSchema = withConfirmPasswordRefine(
  z.object({
    ...baseCadastroFields,
    cpf: cpfSchema,
  })
);

export const cadastroEmpresaSchema = withConfirmPasswordRefine(
  z.object({
    ...baseCadastroFields,
    cnpjMei: cnpjMeiSchema,
    endereco: enderecoSchema,
  })
);

export const cadastroOngSchema = withConfirmPasswordRefine(
  z.object({
    ...baseCadastroFields,
  })
);

export const CADASTRO_SCHEMAS_BY_TIPO = {
  usuario: cadastroUsuarioSchema,
  empresa: cadastroEmpresaSchema,
  ong: cadastroOngSchema,
};

/**
 * Retorna o schema Zod correspondente ao perfil informado.
 * @param {'usuario' | 'empresa' | 'ong'} tipo
 */
export function getCadastroSchema(tipo) {
  return CADASTRO_SCHEMAS_BY_TIPO[tipo] ?? null;
}
