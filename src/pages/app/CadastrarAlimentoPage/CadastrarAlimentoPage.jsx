import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { AlimentoForm } from '../../../components/domain/AlimentoForm/AlimentoForm';
import { Button, Card } from '../../../components/ui';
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
      <header className={styles.header}>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => navigate('/app/empresa/alimentos')}
          className={styles.backButton}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Voltar para Meus Alimentos
        </Button>

        <h1 className={styles.title}>Cadastrar Alimento</h1>
        <p className={styles.subtitle}>
          Preencha as informações do alimento disponível para doação.
        </p>
      </header>

      <Card padding="lg">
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
