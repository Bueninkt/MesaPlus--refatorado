import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Check, Circle } from 'lucide-react';
import { Badge, Button, Card, Input, PasswordInput, Select } from '../../../components/ui';
import { env } from '../../../config/env';
import { ROLE_LABELS } from '../../../config/navigation';
import { useAuth } from '../../../hooks/useAuth';
import {
  getPasswordCriteria,
  novaSenhaSchema,
  recuperarCodigoSchema,
  recuperarEmailSchema,
  USER_ROLES,
} from '../../../schemas/authSchemas';
import { authService } from '../../../services/authService';
import { normalizeError } from '../../../utils/errors';
import styles from './RecuperarSenhaPage.module.css';

const ROLE_OPTIONS = USER_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }));

const STEPS = ['1. E-mail', '2. Código', '3. Nova Senha'];

const CRITERIA_LABELS = [
  { key: 'length', label: 'Entre 10 e 14 caracteres' },
  { key: 'uppercase', label: 'Pelo menos 1 letra maiúscula' },
  { key: 'lowercase', label: 'Pelo menos 1 letra minúscula' },
  { key: 'specialChar', label: 'Pelo menos 1 caractere especial (ex.: ! @ # $ %)' },
  { key: 'match', label: 'As senhas coincidem' },
];

function Stepper({ current }) {
  return (
    <ol className={styles.stepper} aria-label="Etapas da recuperação de senha">
      {STEPS.map((label, index) => {
        const stepNumber = index + 1;
        const isDone = stepNumber < current;
        const isActive = stepNumber === current;
        const stateClass = isDone ? styles.stepDone : isActive ? styles.stepActive : '';
        return (
          <li
            key={label}
            className={`${styles.stepItem} ${stateClass}`.trim()}
            aria-current={isActive ? 'step' : undefined}
          >
            {isDone && <Check size={13} aria-hidden="true" />}
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function notifyMockCode(res) {
  if (env.useMocks && res?.mockCode) {
    toast.info(`Modo de testes: seu código é ${res.mockCode}`, { duration: 10000 });
  }
}

/* ----------------------------- Etapa 1 ----------------------------- */
function EmailStep({ defaultValues, onSent }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(recuperarEmailSchema),
    defaultValues,
  });

  const onSubmit = async (values) => {
    try {
      const res = await authService.requestPasswordReset(values);
      toast.success('Código enviado! Verifique seu e-mail.');
      notifyMockCode(res);
      onSent(values, res);
    } catch (error) {
      toast.error(normalizeError(error, 'Não foi possível enviar o código.').message);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <p className={styles.description}>
        Informe o tipo de conta e o e-mail cadastrado. Enviaremos um código de 6 dígitos para você
        redefinir sua senha.
      </p>
      <Select
        label="Tipo de conta"
        placeholder="Escolha o tipo de conta"
        options={ROLE_OPTIONS}
        error={errors.tipo?.message}
        {...register('tipo')}
      />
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
      <Button type="submit" variant="brand" size="lg" isLoading={isSubmitting} fullWidth>
        Enviar código
      </Button>
    </form>
  );
}

/* ----------------------------- Etapa 2 ----------------------------- */
function CodigoStep({ email, tipo, mockCode, onVerified, onResent, onChangeEmail }) {
  const [resending, setResending] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(recuperarCodigoSchema),
    defaultValues: { codigo: '' },
  });

  const codigoField = register('codigo');

  const onSubmit = async ({ codigo }) => {
    try {
      const res = await authService.verifyResetCode({ email, tipo, codigo });
      toast.success('Código validado! Agora defina sua nova senha.');
      onVerified(res.resetToken);
    } catch (error) {
      toast.error(normalizeError(error, 'Código inválido ou expirado.').message);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await authService.requestPasswordReset({ email, tipo });
      toast.success('Novo código enviado!');
      notifyMockCode(res);
      reset({ codigo: '' });
      onResent(res);
    } catch (error) {
      toast.error(normalizeError(error, 'Não foi possível reenviar o código.').message);
    } finally {
      setResending(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      <p className={styles.description}>
        Enviamos um código para <strong>{email}</strong> ({ROLE_LABELS[tipo]}). Ele é válido por 15
        minutos.
      </p>
      {env.useMocks && mockCode && (
        <p className={styles.mockNotice} role="note">
          Modo de testes (mock): use o código <strong className={styles.codeMono}>{mockCode}</strong>
        </p>
      )}
      <Input
        label="Código de verificação"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="000000"
        maxLength={6}
        error={errors.codigo?.message}
        className={styles.codeInputWrap}
        {...codigoField}
        onChange={(event) => {
          event.target.value = event.target.value.replace(/\D/g, '').slice(0, 6);
          codigoField.onChange(event);
        }}
      />
      <Button
        type="submit"
        variant="brand"
        size="lg"
        isLoading={isSubmitting}
        disabled={resending}
        fullWidth
      >
        Validar código
      </Button>
      <div className={styles.secondaryActions}>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleResend}
          isLoading={resending}
          disabled={isSubmitting}
        >
          Reenviar código
        </Button>
        <Button variant="ghost" size="sm" onClick={onChangeEmail} disabled={isSubmitting || resending}>
          Alterar e-mail
        </Button>
      </div>
    </form>
  );
}

/* ----------------------------- Etapa 3 ----------------------------- */
function NovaSenhaStep({ onSubmitPassword, onCancel, cancelLabel, description }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(novaSenhaSchema),
    defaultValues: { novaSenha: '', confirmarSenha: '' },
    mode: 'onTouched',
  });

  const [novaSenha, confirmarSenha] = useWatch({ control, name: ['novaSenha', 'confirmarSenha'] });
  const criteria = getPasswordCriteria(novaSenha, confirmarSenha);

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(({ novaSenha: senha }) => onSubmitPassword(senha))}
      noValidate
    >
      <p className={styles.description}>{description}</p>
      <PasswordInput
        label="Nova senha"
        autoComplete="new-password"
        placeholder="Crie sua nova senha"
        maxLength={14}
        error={errors.novaSenha?.message}
        {...register('novaSenha')}
      />
      <PasswordInput
        label="Confirmar nova senha"
        autoComplete="new-password"
        placeholder="Repita sua nova senha"
        maxLength={14}
        error={errors.confirmarSenha?.message}
        {...register('confirmarSenha')}
      />
      <ul className={styles.checklist} aria-label="Critérios da nova senha" aria-live="polite">
        {CRITERIA_LABELS.map(({ key, label }) => {
          const met = Boolean(criteria[key]);
          return (
            <li key={key} className={met ? styles.criterionOk : styles.criterionPending}>
              {met ? (
                <Check size={15} aria-hidden="true" />
              ) : (
                <Circle size={13} aria-hidden="true" />
              )}
              <span>{label}</span>
              <span className="sr-only">{met ? '(atendido)' : '(pendente)'}</span>
            </li>
          );
        })}
      </ul>
      <Button type="submit" variant="brand" size="lg" isLoading={isSubmitting} fullWidth>
        Salvar nova senha
      </Button>
      {onCancel && (
        <Button variant="ghost" onClick={onCancel} disabled={isSubmitting} fullWidth>
          {cancelLabel}
        </Button>
      )}
    </form>
  );
}

/* --------------------------- Página / Wizard --------------------------- */
export function RecuperarSenhaPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [flow, setFlow] = useState({ email: '', tipo: '', mockCode: null, resetToken: null });

  /* Fluxo autenticado: entra direto na Etapa 3 */
  if (isAuthenticated && user) {
    const handleAuthenticatedSubmit = async (novaSenha) => {
      try {
        await authService.resetPassword({
          email: user.email,
          tipo: user.tipo,
          userId: user.id,
          novaSenha,
        });
        toast.success('Senha alterada com sucesso!');
        navigate('/app/perfil', { replace: true });
      } catch (error) {
        toast.error(normalizeError(error, 'Não foi possível alterar a senha.').message);
      }
    };

    return (
      <Card
        variant="auth"
        padding="lg"
        headerBadge={<Badge variant="mint">Segurança da Conta</Badge>}
        title="Alterar senha"
        subtitle={`Conta conectada: ${user.email} (${ROLE_LABELS[user.tipo]})`}
      >
        <NovaSenhaStep
          description="Defina uma nova senha para sua conta. Você continuará conectado após a alteração."
          onSubmitPassword={handleAuthenticatedSubmit}
          onCancel={() => navigate('/app/perfil')}
          cancelLabel="Cancelar e voltar ao perfil"
        />
      </Card>
    );
  }

  /* Fluxo público em 3 etapas */
  const handlePublicSubmit = async (novaSenha) => {
    try {
      await authService.resetPassword({
        email: flow.email,
        tipo: flow.tipo,
        resetToken: flow.resetToken,
        novaSenha,
      });
      toast.success('Senha redefinida com sucesso! Entre com sua nova senha.');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(normalizeError(error, 'Não foi possível redefinir a senha.').message);
    }
  };

  return (
    <Card
      variant="auth"
      padding="lg"
      headerBadge={<Badge variant="sky">Recuperação de Acesso</Badge>}
      title="Recuperar senha"
      subtitle="Siga as três etapas rápidas para redefinir sua senha com segurança."
      footer={
        <div className={styles.footerLinks}>
          <Link to="/login" className={styles.brandLink}>
            Voltar ao login
          </Link>
        </div>
      }
    >
      <Stepper current={step} />

      {step === 1 && (
        <EmailStep
          defaultValues={{ tipo: flow.tipo, email: flow.email }}
          onSent={(values, res) => {
            setFlow({
              email: values.email,
              tipo: values.tipo,
              mockCode: res?.mockCode ?? null,
              resetToken: null,
            });
            setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <CodigoStep
          email={flow.email}
          tipo={flow.tipo}
          mockCode={flow.mockCode}
          onVerified={(resetToken) => {
            setFlow((prev) => ({ ...prev, resetToken, mockCode: null }));
            setStep(3);
          }}
          onResent={(res) => setFlow((prev) => ({ ...prev, mockCode: res?.mockCode ?? null }))}
          onChangeEmail={() => {
            setFlow((prev) => ({ ...prev, mockCode: null, resetToken: null }));
            setStep(1);
          }}
        />
      )}

      {step === 3 && (
        <NovaSenhaStep
          description={`Crie uma nova senha forte para ${flow.email}.`}
          onSubmitPassword={handlePublicSubmit}
        />
      )}
    </Card>
  );
}
