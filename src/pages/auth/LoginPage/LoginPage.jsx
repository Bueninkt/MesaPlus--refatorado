import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Badge, Button, Card, Input, PasswordInput, Select } from '../../../components/ui';
import { DEFAULT_ROUTE_BY_ROLE, ROLE_LABELS } from '../../../config/navigation';
import { useAuth } from '../../../hooks/useAuth';
import { loginSchema, USER_ROLES } from '../../../schemas/authSchemas';
import { normalizeError } from '../../../utils/errors';
import styles from './LoginPage.module.css';

const ROLE_OPTIONS = USER_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }));

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const registeredTipo = USER_ROLES.includes(location.state?.registeredTipo)
    ? location.state.registeredTipo
    : '';
  const registeredEmail =
    typeof location.state?.registeredEmail === 'string' ? location.state.registeredEmail : '';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { tipo: registeredTipo, email: registeredEmail, senha: '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  useEffect(() => {
    if (location.state?.justRegistered && !location.state?.registeredEmail) {
      toast.info('Cadastro concluído! Entre com seu e-mail e senha para acessar.', {
        id: 'login-just-registered',
      });
    }
  }, [location.state]);

  const onSubmit = async (values) => {
    try {
      const session = await login(values);
      const defaultTarget = DEFAULT_ROUTE_BY_ROLE[session.user.tipo] || '/';
      const fromPath = location.state?.from?.pathname;
      const destination = fromPath && fromPath.startsWith('/app') ? fromPath : defaultTarget;

      toast.success(`Bem-vindo(a), ${session.user.nome}!`);
      navigate(destination, { replace: true });
    } catch (error) {
      toast.error(normalizeError(error, 'Falha no login. Tente novamente.').message);
    }
  };

  return (
    <Card
      variant="auth"
      padding="lg"
      headerBadge={<Badge variant="mint">Acesso à Plataforma</Badge>}
      title="Entrar no MesaPlus"
      subtitle="Acesse sua conta para publicar doações ou reservar alimentos disponíveis."
      footer={
        <div className={styles.footerLinks}>
          <span>
            Ainda não tem uma conta?{' '}
            <Link to="/cadastro" className={styles.brandLink}>
              Cadastre-se gratuitamente
            </Link>
          </span>
        </div>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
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
        <div className={styles.passwordBlock}>
          <PasswordInput
            label="Senha"
            autoComplete="current-password"
            placeholder="Digite sua senha"
            maxLength={14}
            error={errors.senha?.message}
            {...register('senha')}
          />
          <div className={styles.forgotRow}>
            <Link to="/recuperar-senha" className={styles.forgotLink}>
              Esqueci minha senha
            </Link>
          </div>
        </div>

        <Button type="submit" variant="brand" size="lg" isLoading={isSubmitting} fullWidth>
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>
    </Card>
  );
}
