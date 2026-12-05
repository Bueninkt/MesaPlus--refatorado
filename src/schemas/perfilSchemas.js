import { z } from 'zod';
import { emailSchema, enderecoSchema, nomeSchema, telefoneSchema } from './commonSchemas';

export const perfilUsuarioSchema = z.object({
  nome: nomeSchema,
  email: emailSchema,
  telefone: telefoneSchema,
});

export const perfilOngSchema = z.object({
  nome: nomeSchema,
  email: emailSchema,
  telefone: telefoneSchema,
});

export const perfilEmpresaSchema = z.object({
  nome: nomeSchema,
  email: emailSchema,
  telefone: telefoneSchema,
  endereco: enderecoSchema,
});

export function getPerfilSchemaByRole(role) {
  switch (role) {
    case 'empresa':
      return perfilEmpresaSchema;
    case 'ong':
      return perfilOngSchema;
    case 'usuario':
    default:
      return perfilUsuarioSchema;
  }
}
