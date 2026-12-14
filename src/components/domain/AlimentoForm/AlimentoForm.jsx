import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import {
  createAlimentoSchema,
  normalizeAlimentoPayload,
  updateAlimentoSchema,
} from '../../../schemas/alimentoSchemas';
import { catalogoAuxService } from '../../../services/catalogoAuxService';
import { formatTipoPesoLabel } from '../../../utils/formatters';
import { Button, ImageUpload, Input, Select, Spinner, Textarea } from '../../ui';
import styles from './AlimentoForm.module.css';

function getTodayLocalIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildDefaultValues(initialValues) {
  if (!initialValues) {
    return {
      nome: '',
      dataValidade: '',
      quantidade: '',
      peso: '',
      tipoPesoId: '',
      categoriaIds: [],
      descricao: '',
      imagem: null,
    };
  }

  const categoriaIds = Array.isArray(initialValues.categorias)
    ? initialValues.categorias.map((cat) => Number(cat.id))
    : Array.isArray(initialValues.categoriaIds)
      ? initialValues.categoriaIds.map(Number)
      : [];

  return {
    nome: initialValues.nome ?? '',
    dataValidade: initialValues.dataValidade ?? '',
    quantidade:
      initialValues.quantidade !== undefined && initialValues.quantidade !== null
        ? String(initialValues.quantidade)
        : '',
    peso:
      initialValues.peso !== undefined && initialValues.peso !== null
        ? String(initialValues.peso)
        : '',
    tipoPesoId:
      initialValues.tipoPesoId !== undefined && initialValues.tipoPesoId !== null
        ? String(initialValues.tipoPesoId)
        : initialValues.tipoPeso?.id
          ? String(initialValues.tipoPeso.id)
          : '',
    categoriaIds,
    descricao: initialValues.descricao ?? '',
    imagem: initialValues.imagem ?? null,
  };
}

export function AlimentoForm({
  mode = 'create',
  initialValues = null,
  onSubmit,
  onCancel,
  submitLabel,
  isSubmitting: externalSubmitting = false,
}) {
  const [categorias, setCategorias] = useState([]);
  const [tiposPeso, setTiposPeso] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const schema = mode === 'edit' ? updateAlimentoSchema : createAlimentoSchema;
  const todayIso = useMemo(() => getTodayLocalIso(), []);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: buildDefaultValues(initialValues),
  });

  const descricaoValue = useWatch({ control, name: 'descricao' }) || '';

  useEffect(() => {
    reset(buildDefaultValues(initialValues));
  }, [initialValues, reset]);

  useEffect(() => {
    let active = true;

    async function loadOptions() {
      setIsLoadingOptions(true);
      try {
        const [cats, pesos] = await Promise.all([
          catalogoAuxService.listCategorias(),
          catalogoAuxService.listTiposPeso(),
        ]);
        if (active) {
          setCategorias(cats || []);
          setTiposPeso(pesos || []);
        }
      } catch (err) {
        if (active) {
          toast.error(err?.message || 'Erro ao carregar categorias e unidades de peso.');
        }
      } finally {
        if (active) {
          setIsLoadingOptions(false);
        }
      }
    }

    loadOptions();
    return () => {
      active = false;
    };
  }, []);

  const tipoPesoOptions = useMemo(
    () => tiposPeso.map((tp) => ({ value: String(tp.id), label: formatTipoPesoLabel(tp) })),
    [tiposPeso]
  );

  const busy = isSubmitting || externalSubmitting || isUploadingImage;
  const resolvedSubmitLabel =
    submitLabel || (mode === 'edit' ? 'Salvar alterações' : 'Cadastrar alimento');

  async function handleFormSubmit(values) {
    if (isUploadingImage) return;
    const normalized = normalizeAlimentoPayload(values);
    await onSubmit?.(normalized);
  }

  if (isLoadingOptions) {
    return (
      <div className={styles.loadingBox}>
        <Spinner size="md" label="Carregando opções do formulário..." />
        <span>Carregando categorias e unidades...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className={styles.form} noValidate>
      <div className={styles.row}>
        <Input
          label="Nome do alimento"
          placeholder="Ex.: Pães Franceses do Dia, Arroz Tipo 1"
          maxLength={60}
          error={errors.nome?.message}
          disabled={busy}
          {...register('nome')}
        />

        <Input
          label="Data de validade"
          type="date"
          min={todayIso}
          error={errors.dataValidade?.message}
          disabled={busy}
          {...register('dataValidade')}
        />
      </div>

      <div className={styles.rowThree}>
        <Input
          label="Quantidade disponível"
          type="number"
          min={mode === 'edit' ? 0 : 1}
          step="1"
          placeholder={mode === 'edit' ? '0' : '1'}
          error={errors.quantidade?.message}
          disabled={busy}
          {...register('quantidade')}
        />

        <Input
          label="Peso por unidade"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Ex.: 1.5"
          error={errors.peso?.message}
          disabled={busy}
          {...register('peso')}
        />

        <Select
          label="Tipo de peso"
          placeholder="Selecione..."
          options={tipoPesoOptions}
          error={errors.tipoPesoId?.message}
          disabled={busy}
          {...register('tipoPesoId')}
        />
      </div>

      <Controller
        name="categoriaIds"
        control={control}
        render={({ field }) => {
          const selectedIds = Array.isArray(field.value) ? field.value.map(Number) : [];

          function toggleCategory(catId) {
            if (selectedIds.includes(catId)) {
              field.onChange(selectedIds.filter((id) => id !== catId));
            } else {
              field.onChange([...selectedIds, catId]);
            }
          }

          return (
            <fieldset className={styles.fieldset} disabled={busy}>
              <legend className={styles.legend}>Categorias</legend>
              <div className={styles.categoriesGrid}>
                {categorias.map((categoria) => {
                  const checked = selectedIds.includes(categoria.id);
                  return (
                    <label
                      key={categoria.id}
                      className={`${styles.categoryItem} ${checked ? styles.categoryItemChecked : ''}`.trim()}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(categoria.id)}
                        className={styles.checkbox}
                      />
                      {checked && <Check size={14} aria-hidden="true" />}
                      <span>{categoria.nome}</span>
                    </label>
                  );
                })}
              </div>
              {errors.categoriaIds?.message && (
                <span role="alert" className={styles.error}>
                  {errors.categoriaIds.message}
                </span>
              )}
            </fieldset>
          );
        }}
      />

      <Textarea
        label="Descrição"
        rows={4}
        maxLength={500}
        placeholder="Descreva o estado do alimento, embalagem, orientações de retirada..."
        helperText={`${descricaoValue.length}/500 caracteres`}
        error={errors.descricao?.message}
        disabled={busy}
        {...register('descricao')}
      />

      <Controller
        name="imagem"
        control={control}
        render={({ field }) => (
          <ImageUpload
            label="Foto do alimento"
            folder="alimentos"
            value={field.value}
            onChange={field.onChange}
            onUploadingChange={setIsUploadingImage}
            error={errors.imagem?.message}
            disabled={isSubmitting || externalSubmitting}
          />
        )}
      />

      <div className={styles.actions}>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={busy}>
            Cancelar
          </Button>
        )}
        <Button
          type="submit"
          variant="brand"
          isLoading={isSubmitting || externalSubmitting}
          disabled={isUploadingImage}
        >
          {isUploadingImage ? 'Aguardando upload...' : resolvedSubmitLabel}
        </Button>
      </div>
    </form>
  );
}
