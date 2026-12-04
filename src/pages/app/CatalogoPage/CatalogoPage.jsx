import { Card } from '../../../components/ui';
import { ROLE_LABELS } from '../../../config/navigation';
import { useAuth } from '../../../hooks/useAuth';

export function CatalogoPage() {
  const { role } = useAuth();

  return (
    <Card
      title="Catálogo de Alimentos"
      subtitle="Unificação de Home ONG e Home Usuário (implementação completa na Fase 06)."
    >
      <p>Perfil ativo: {ROLE_LABELS[role] || role}.</p>
    </Card>
  );
}
