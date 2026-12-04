import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button, Card, Input, Select } from '../../../components/ui';
import { DEFAULT_ROUTE_BY_ROLE } from '../../../config/navigation';
import { useAuth } from '../../../hooks/useAuth';
import { normalizeError } from '../../../utils/errors';

const ROLE_OPTIONS = [
  { value: 'usuario', label: 'Usuário' },
  { value: 'empresa', label: 'Empresa' },
  { value: 'ong', label: 'ONG' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [tipo, setTipo] = useState('usuario');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const session = await login({ email, senha, tipo });
      const defaultTarget = DEFAULT_ROUTE_BY_ROLE[session.user.tipo] || '/';
      const fromPath = location.state?.from?.pathname;
      const destination = fromPath && fromPath.startsWith('/app') ? fromPath : defaultTarget;

      toast.success(`Bem-vindo(a), ${session.user.nome}!`);
      navigate(destination, { replace: true });
    } catch (error) {
      const appError = normalizeError(error);
      toast.error(appError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card
      title="Entrar no MesaPlus"
      subtitle="Acesse sua conta (formulário base da Fase 02 — validação Zod na Fase 03)."
      footer={
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
          <Link to="/recuperar-senha">Esqueci minha senha</Link>
          <Link to="/cadastro">Criar conta</Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--space-4)' }}>
        <Select
          label="Tipo de conta"
          value={tipo}
          onChange={(e) => setTipo(e.target.value)}
          options={ROLE_OPTIONS}
          required
        />
        <Input
          label="E-mail"
          type="email"
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Senha"
          type="password"
          placeholder="Digite sua senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
        />
        <Button type="submit" isLoading={submitting} fullWidth>
          Entrar
        </Button>
      </form>
    </Card>
  );
}
