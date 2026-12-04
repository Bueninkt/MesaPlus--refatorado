import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui';

export function LandingPage() {
  return (
    <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
      <Card
        title="MesaPlus v2"
        subtitle="Página inicial institucional (placeholder da Fase 02 — implementação completa na Fase 03)."
      >
        <p>
          Plataforma que conecta empresas doadoras a ONGs e usuários beneficiários para reduzir o
          desperdício de alimentos.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <Link to="/login">Entrar</Link>
          <Link to="/cadastro">Cadastrar-se</Link>
        </div>
      </Card>

      <section id="sobre-nos">
        <h3>Sobre Nós</h3>
        <p>Conteúdo institucional em construção (Fase 03).</p>
      </section>
      <section id="problema">
        <h3>O Problema</h3>
        <p>Conteúdo institucional em construção (Fase 03).</p>
      </section>
      <section id="proximos-passos">
        <h3>Próximos Passos</h3>
        <p>Conteúdo institucional em construção (Fase 03).</p>
      </section>
      <section id="beneficios">
        <h3>Benefícios</h3>
        <p>Conteúdo institucional em construção (Fase 03).</p>
      </section>
    </div>
  );
}
