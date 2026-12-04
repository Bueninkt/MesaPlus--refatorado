import { z } from 'zod';
import { unmaskDigits } from '../utils/masks';
import { isValidCPF, isValidCNPJ, isDateTodayOrFuture } from '../utils/validators';

const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;

export const nomeSchema = z
  .string()
  .trim()
  .min(2, 'O nome deve ter pelo menos 2 caracteres.')
  .max(100, 'O nome deve ter no máximo 100 caracteres.')
  .regex(/^[A-ZÀ-ÖØ-Ý]/, 'O nome deve começar com letra maiúscula.');

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'O e-mail é obrigatório.')
  .max(120, 'O e-mail deve ter no máximo 120 caracteres.')
  .email('Informe um e-mail válido.');

export const senhaSchema = z
  .string()
  .min(10, 'A senha deve ter no mínimo 10 caracteres.')
  .max(14, 'A senha deve ter no máximo 14 caracteres.')
  .regex(/[A-Z]/, 'A senha deve conter pelo menos 1 letra maiúscula.')
  .regex(/[a-z]/, 'A senha deve conter pelo menos 1 letra minúscula.')
  .regex(SPECIAL_CHAR_REGEX, 'A senha deve conter pelo menos 1 caractere especial.');

export const telefoneSchema = z
  .string()
  .refine((val) => {
    const digits = unmaskDigits(val);
    return digits.length === 10 || digits.length === 11;
  }, 'Informe um telefone válido com DDD (10 ou 11 dígitos).');

export const cpfSchema = z
  .string()
  .refine((val) => unmaskDigits(val).length === 11, 'O CPF deve conter 11 dígitos.')
  .refine((val) => isValidCPF(val), 'CPF inválido.');

export const cnpjMeiSchema = z
  .string()
  .refine((val) => unmaskDigits(val).length === 14, 'O CNPJ/MEI deve conter 14 dígitos.')
  .refine((val) => isValidCNPJ(val), 'CNPJ/MEI inválido.');

export const enderecoSchema = z
  .string()
  .trim()
  .min(5, 'O endereço deve ter pelo menos 5 caracteres.')
  .max(150, 'O endereço deve ter no máximo 150 caracteres.')
  .regex(/[a-zA-ZÀ-ÿ]/, 'O endereço deve conter letras.');

export const dataFuturaSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida. Use o formato YYYY-MM-DD.')
  .refine((val) => isDateTodayOrFuture(val), 'A data deve ser hoje ou uma data futura.');

export const mediaAssetSchema = z.object({
  url: z.string().min(1, 'URL da imagem é obrigatória.'),
  publicId: z.string().min(1, 'Identificador da imagem é obrigatório.'),
});
