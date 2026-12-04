import { Card } from '../../../components/ui';
import { ROLE_LABELS } from '../../../config/navigation';
import { useAuth } from '../../../hooks/useAuth';

export function SobreNosPage() {
  const { user, role } = useAuth();

  return (
    <Card
      title="Sobre Nós"
      subtitle="Página autenticada compartilhada entre Empresa, ONG e Usuário (conteúdo completo na Fase 08)."
    >
      <p>
        Logado como <strong>{user?.nome}</strong> ({ROLE_LABELS[role] || role}).
      </p>
    </Card>
  );
}
