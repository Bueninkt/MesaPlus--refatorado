import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui';

export function RecuperarSenhaPage() {
  return (
    <Card
      title="Recuperar Senha"
      subtitle="Placeholder da Fase 02 — fluxo em 3 etapas na Fase 03."
    >
      <p>Rota híbrida acessível para visitantes e usuários autenticados.</p>
      <Link to="/login">Ir para o login</Link>
    </Card>
  );
}
