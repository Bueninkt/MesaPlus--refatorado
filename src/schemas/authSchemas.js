import { z } from 'zod';
import { emailSchema, senhaSchema } from './commonSchemas';

/**
 * Regex de caractere especial unificada (mesma regra de commonSchemas.senhaSchema).
 * Mantida aqui também para alimentar o checklist em tempo real (getPasswordCriteria).
 */
export const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 14;

export const USER_ROLES = ['usuario', 'empresa', 'ong'];

export const userRoleSchema = z.enum(USER_ROLES, {
  error: 'Selecione o tipo de conta.',
});

export const loginSchema = z.object({
  tipo: userRoleSchema,
  email: emailSchema,
  senha: z.string().min(1, 'A senha é obrigatória.').pipe(senhaSchema),
});

export const recuperarEmailSchema = z.object({
  tipo: userRoleSchema,
  email: emailSchema,
});

export const recuperarCodigoSchema = z.object({
  codigo: z
    .string()
    .trim()
    .min(1, 'O código é obrigatório.')
    .regex(/^\d{6}$/, 'O código deve conter exatamente 6 dígitos numéricos.'),
});

export const novaSenhaSchema = z
  .object({
    novaSenha: z.string().min(1, 'A nova senha é obrigatória.').pipe(senhaSchema),
    confirmarSenha: z.string().min(1, 'Confirme a nova senha.'),
  })
  .refine((data) => data.novaSenha === data.confirmarSenha, {
    path: ['confirmarSenha'],
    message: 'As senhas não coincidem.',
  });

/**
 * Critérios de senha para checklist em tempo real.
 * @param {string} password
 * @param {string} confirmPassword
 * @returns {{ length: boolean, uppercase: boolean, lowercase: boolean, specialChar: boolean, match: boolean }}
 */
export function getPasswordCriteria(password = '', confirmPassword = '') {
  const value = String(password ?? '');
  const confirm = String(confirmPassword ?? '');
  return {
    length: value.length >= PASSWORD_MIN_LENGTH && value.length <= PASSWORD_MAX_LENGTH,
    uppercase: /[A-Z]/.test(value),
    lowercase: /[a-z]/.test(value),
    specialChar: SPECIAL_CHAR_REGEX.test(value),
    match: value !== '' && value === confirm,
  };
}
