import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui';

export function HudCadastrosPage() {
  return (
    <Card
      title="Escolha seu perfil de cadastro"
      subtitle="Placeholder da Fase 02 — implementação completa na Fase 04."
    >
      <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <Link to="/cadastro/usuario">Cadastrar como Usuário</Link>
        <Link to="/cadastro/empresa">Cadastrar como Empresa</Link>
        <Link to="/cadastro/ong">Cadastrar como ONG</Link>
      </div>
    </Card>
  );
}
