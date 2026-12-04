import { Link, useParams } from 'react-router-dom';
import { Card } from '../../../components/ui';
import { ROLE_LABELS } from '../../../config/navigation';

export function CadastroPage() {
  const { tipo } = useParams();
  const roleLabel = ROLE_LABELS[tipo] || tipo;

  return (
    <Card
      title={`Cadastro — ${roleLabel}`}
      subtitle="Placeholder da Fase 02 — formulário completo na Fase 04."
    >
      <p>Tipo selecionado: {roleLabel}</p>
      <Link to="/cadastro">Voltar para escolha de perfil</Link>
    </Card>
  );
}
