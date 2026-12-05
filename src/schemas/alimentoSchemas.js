import { z } from 'zod';
import { dataFuturaSchema } from './commonSchemas';

function parseOptionalNumber(val) {
  if (val === '' || val === null || val === undefined) {
    return undefined;
  }
  if (typeof val === 'string') {
    const normalized = val.trim().replace(',', '.');
    if (normalized === '') return undefined;
    return Number(normalized);
  }
  return Number(val);
}

const pesoSchema = z.preprocess(
  parseOptionalNumber,
  z
    .number({
      error: 'Informe um peso numérico válido.',
    })
    .positive('O peso deve ser maior que zero.')
    .refine(
      (val) => Math.abs(Math.round(val * 100) - val * 100) < 1e-6,
      'O peso deve ter no máximo 2 casas decimais.'
    )
);

const tipoPesoIdSchema = z.preprocess(
  parseOptionalNumber,
  z
    .number({
      error: 'Selecione a unidade de peso.',
    })
    .int('Unidade de peso inválida.')
    .positive('Selecione a unidade de peso.')
);

const baseAlimentoFields = {
  nome: z
    .string()
    .trim()
    .min(2, 'O nome do alimento deve ter pelo menos 2 caracteres.')
    .max(60, 'O nome do alimento deve ter no máximo 60 caracteres.'),
  descricao: z
    .string()
    .trim()
    .min(10, 'A descrição deve ter pelo menos 10 caracteres.')
    .max(500, 'A descrição deve ter no máximo 500 caracteres.'),
  dataValidade: dataFuturaSchema,
  peso: pesoSchema,
  tipoPesoId: tipoPesoIdSchema,
  categoriaIds: z
    .array(z.coerce.number().int().positive())
    .min(1, 'Selecione ao menos uma categoria.'),
  imagem: z
    .object(
      {
        url: z.string().min(1, 'URL da imagem é obrigatória.'),
        publicId: z.string().min(1, 'Identificador da imagem é obrigatório.'),
      },
      {
        error: 'A foto do alimento é obrigatória.',
      }
    )
    .nullable()
    .refine((val) => Boolean(val && val.url && val.publicId), {
      message: 'A foto do alimento é obrigatória.',
    }),
};

export const createAlimentoSchema = z.object({
  ...baseAlimentoFields,
  quantidade: z.preprocess(
    parseOptionalNumber,
    z
      .number({
        error: 'Informe a quantidade disponível.',
      })
      .int('A quantidade deve ser um número inteiro.')
      .min(1, 'A quantidade deve ser de pelo menos 1 unidade.')
  ),
});

export const updateAlimentoSchema = z.object({
  ...baseAlimentoFields,
  quantidade: z.preprocess(
    parseOptionalNumber,
    z
      .number({
        error: 'Informe a quantidade disponível.',
      })
      .int('A quantidade deve ser um número inteiro.')
      .min(0, 'A quantidade não pode ser negativa.')
  ),
});

export function normalizeAlimentoPayload(values) {
  return {
    nome: String(values.nome ?? '').trim(),
    descricao: String(values.descricao ?? '').trim(),
    dataValidade: String(values.dataValidade ?? '').trim(),
    quantidade: Math.trunc(Number(values.quantidade)),
    peso: Math.round(Number(values.peso) * 100) / 100,
    tipoPesoId: Number(values.tipoPesoId),
    categoriaIds: Array.isArray(values.categoriaIds)
      ? Array.from(new Set(values.categoriaIds.map(Number).filter((id) => Number.isInteger(id) && id > 0)))
      : [],
    imagem: values.imagem
      ? {
          url: String(values.imagem.url),
          publicId: String(values.imagem.publicId),
        }
      : null,
  };
}
