import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui';
import { ROLE_LABELS } from '../../../config/navigation';
import { useAuth } from '../../../hooks/useAuth';

export function MeuPerfilPage() {
  const { user, role } = useAuth();

  return (
    <Card
      title="Meu Perfil"
      subtitle="Perfil unificado (implementação completa na Fase 08)."
    >
      <p>
        <strong>Nome:</strong> {user?.nome}
      </p>
      <p>
        <strong>E-mail:</strong> {user?.email}
      </p>
      <p>
        <strong>Perfil:</strong> {ROLE_LABELS[role] || role}
      </p>
      <Link to="/recuperar-senha">Alterar / Recuperar senha</Link>
    </Card>
  );
}
