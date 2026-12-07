import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Check, Circle } from 'lucide-react';
import { toast } from 'sonner';
import { Badge, Button, Card, Input, PasswordInput } from '../../../components/ui';
import { getPasswordCriteria } from '../../../schemas/authSchemas';
import { getCadastroSchema } from '../../../schemas/cadastroSchemas';
import { authService } from '../../../services/authService';
import { normalizeError } from '../../../utils/errors';
import { maskCNPJ, maskCPF, maskPhone, unmaskDigits } from '../../../utils/masks';
import styles from './CadastroPage.module.css';

const PROFILE_CONFIG = {
  usuario: {
    badgeLabel: 'Perfil · Pessoa Física',
    badgeVariant: 'amber',
    title: 'Cadastro de Usuário',
    subtitle: 'Crie sua conta de pessoa física para reservar alimentos disponíveis.',
    nameLabel: 'Nome completo',
    namePlaceholder: 'Ex.: Maria da Silva',
    nameAutoComplete: 'name',
  },
  empresa: {
    badgeLabel: 'Perfil · Empresa Doadora',
    badgeVariant: 'sky',
    title: 'Cadastro de Empresa',
    subtitle: 'Cadastre sua empresa doadora para disponibilizar alimentos excedentes.',
    nameLabel: 'Nome da empresa',
    namePlaceholder: 'Ex.: Padaria Artesanal do Bairro',
    nameAutoComplete: 'organization',
  },
  ong: {
    badgeLabel: 'Perfil · ONG Beneficiária',
    badgeVariant: 'mint',
    title: 'Cadastro de ONG',
    subtitle: 'Cadastre sua organização beneficiária para acessar doações.',
    nameLabel: 'Nome da ONG',
    namePlaceholder: 'Ex.: Instituto Mesa Solidária',
    nameAutoComplete: 'organization',
  },
};

const PASSWORD_CHECKLIST = [
  { key: 'length', label: '10 a 14 caracteres' },
  { key: 'uppercase', label: 'Ao menos 1 letra maiúscula' },
  { key: 'lowercase', label: 'Ao menos 1 letra minúscula' },
  { key: 'specialChar', label: 'Ao menos 1 caractere especial (! @ # $ %)' },
  { key: 'match', label: 'Senhas coincidem' },
];

function getDefaultValues(tipo) {
  const base = {
    nome: '',
    email: '',
    telefone: '',
    senha: '',
    confirmarSenha: '',
  };

  if (tipo === 'usuario') {
    return { ...base, cpf: '' };
  }

  if (tipo === 'empresa') {
    return { ...base, cnpjMei: '', endereco: '' };
  }

  return base;
}

function buildRegisterPayload(tipo, values) {
  const base = {
    nome: values.nome.trim(),
    email: values.email.trim(),
    senha: values.senha,
    telefone: unmaskDigits(values.telefone),
  };

  if (tipo === 'usuario') {
    return {
      ...base,
      cpf: unmaskDigits(values.cpf),
    };
  }

  if (tipo === 'empresa') {
    return {
      ...base,
      cnpjMei: unmaskDigits(values.cnpjMei),
      endereco: values.endereco.trim(),
    };
  }

  return base;
}

function CadastroForm({ tipo }) {
  const navigate = useNavigate();
  const config = PROFILE_CONFIG[tipo];
  const schema = getCadastroSchema(tipo);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(tipo),
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const [senhaValue, confirmarValue] = useWatch({
    control,
    name: ['senha', 'confirmarSenha'],
  });
  const criteria = getPasswordCriteria(senhaValue || '', confirmarValue || '');

  const telefoneField = register('telefone');
  const cpfField = tipo === 'usuario' ? register('cpf') : null;
  const cnpjField = tipo === 'empresa' ? register('cnpjMei') : null;

  const onSubmit = async (values) => {
    const payload = buildRegisterPayload(tipo, values);

    try {
      await authService.register(tipo, payload);
      toast.success('Cadastro realizado com sucesso! Faça login para continuar.');
      navigate('/login', {
        replace: true,
        state: {
          justRegistered: true,
          registeredEmail: payload.email,
          registeredTipo: tipo,
        },
      });
    } catch (error) {
      const normalized = normalizeError(error, 'Não foi possível concluir o cadastro.');
      if (normalized.fieldErrors && typeof normalized.fieldErrors === 'object') {
        Object.entries(normalized.fieldErrors).forEach(([field, message]) => {
          if (typeof message === 'string' && message) {
            setError(field, { type: 'server', message });
          }
        });
      }
      toast.error(normalized.message);
    }
  };

  return (
    <Card
      variant="auth"
      padding="lg"
      headerBadge={<Badge variant={config.badgeVariant}>{config.badgeLabel}</Badge>}
      title={config.title}
      subtitle={config.subtitle}
      footer={
        <div className={styles.footerLinks}>
          <Link to="/cadastro" className={styles.switchLink}>
            Trocar perfil de cadastro
          </Link>
          <span>
            Já tem conta?{' '}
            <Link to="/login" className={styles.brandLink}>
              Entrar
            </Link>
          </span>
        </div>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.grid}>
          <div className={styles.fullSpan}>
            <Input
              label={config.nameLabel}
              type="text"
              autoComplete={config.nameAutoComplete}
              placeholder={config.namePlaceholder}
              maxLength={100}
              error={errors.nome?.message}
              {...register('nome')}
            />
          </div>

          <Input
            label="E-mail"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="seu@email.com"
            maxLength={120}
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Telefone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(11) 99999-9999"
            maxLength={15}
            error={errors.telefone?.message}
            {...telefoneField}
            onChange={(event) => {
              event.target.value = maskPhone(event.target.value);
              telefoneField.onChange(event);
            }}
          />

          {tipo === 'usuario' && cpfField && (
            <div className={styles.fullSpan}>
              <Input
                label="CPF"
                type="text"
                inputMode="numeric"
                placeholder="000.000.000-00"
                maxLength={14}
                error={errors.cpf?.message}
                {...cpfField}
                onChange={(event) => {
                  event.target.value = maskCPF(event.target.value);
                  cpfField.onChange(event);
                }}
              />
            </div>
          )}

          {tipo === 'empresa' && cnpjField && (
            <>
              <Input
                label="CNPJ / MEI"
                type="text"
                inputMode="numeric"
                placeholder="00.000.000/0000-00"
                maxLength={18}
                error={errors.cnpjMei?.message}
                {...cnpjField}
                onChange={(event) => {
                  event.target.value = maskCNPJ(event.target.value);
                  cnpjField.onChange(event);
                }}
              />

              <Input
                label="Endereço"
                type="text"
                autoComplete="street-address"
                placeholder="Rua, número, bairro, cidade - UF"
                maxLength={150}
                error={errors.endereco?.message}
                {...register('endereco')}
              />
            </>
          )}

          <PasswordInput
            label="Senha"
            autoComplete="new-password"
            placeholder="Crie uma senha forte"
            maxLength={14}
            error={errors.senha?.message}
            {...register('senha')}
          />

          <PasswordInput
            label="Confirmar senha"
            autoComplete="new-password"
            placeholder="Repita sua senha"
            maxLength={14}
            error={errors.confirmarSenha?.message}
            {...register('confirmarSenha')}
          />
        </div>

        <div className={styles.criteriaCard}>
          <span className={styles.criteriaHeading}>Requisitos de segurança da senha</span>
          <ul className={styles.criteriaGrid} aria-label="Critérios da senha" aria-live="polite">
            {PASSWORD_CHECKLIST.map(({ key, label }) => {
              const met = Boolean(criteria[key]);
              return (
                <li
                  key={key}
                  className={`${styles.criteriaItem} ${met ? styles.criteriaMet : ''}`.trim()}
                >
                  {met ? (
                    <Check size={15} aria-hidden="true" className={styles.checkIcon} />
                  ) : (
                    <Circle size={13} aria-hidden="true" className={styles.pendingIcon} />
                  )}
                  <span>{label}</span>
                  <span className="sr-only">{met ? '(atendido)' : '(pendente)'}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <Button type="submit" variant="brand" size="lg" isLoading={isSubmitting} fullWidth>
          {isSubmitting ? 'Cadastrando...' : 'Criar conta'}
        </Button>
      </form>
    </Card>
  );
}

export function CadastroPage() {
  const { tipo } = useParams();

  if (!tipo || !PROFILE_CONFIG[tipo]) {
    return <Navigate to="/cadastro" replace />;
  }

  return <CadastroForm key={tipo} tipo={tipo} />;
}
