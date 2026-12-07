import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { AlimentoForm } from '../../../components/domain/AlimentoForm/AlimentoForm';
import { Badge, Button, Card } from '../../../components/ui';
import { alimentosService } from '../../../services/alimentosService';
import styles from './CadastrarAlimentoPage.module.css';

export function CadastrarAlimentoPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleCreate(payload) {
    setIsSubmitting(true);
    try {
      await alimentosService.create(payload);
      toast.success('Alimento cadastrado com sucesso!');
      navigate('/app/empresa/alimentos');
    } catch (err) {
      toast.error(err?.message || 'Não foi possível cadastrar o alimento.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className={styles.page}>
      <div className={styles.topRow}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => navigate('/app/empresa/alimentos')}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Voltar para Meus Alimentos
        </Button>
      </div>

      <Card
        variant="auth"
        padding="lg"
        headerBadge={<Badge variant="sky">Novo Lote Solidário</Badge>}
        title="Cadastrar Alimento"
        subtitle="Preencha os dados de validade, peso, estoque e foto para disponibilizar o lote no catálogo."
      >
        <AlimentoForm
          mode="create"
          onSubmit={handleCreate}
          onCancel={() => navigate('/app/empresa/alimentos')}
          isSubmitting={isSubmitting}
        />
      </Card>
    </section>
  );
}
