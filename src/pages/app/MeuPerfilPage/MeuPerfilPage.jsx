import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Edit3, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Badge, Button, Card, ImageUpload, Input, SafeImage, Spinner } from '../../../components/ui';
import { ROLE_LABELS } from '../../../config/navigation';
import { useAuth } from '../../../hooks/useAuth';
import { getPerfilSchemaByRole } from '../../../schemas/perfilSchemas';
import { mediaService } from '../../../services/mediaService';
import { perfilService } from '../../../services/perfilService';
import { normalizeError } from '../../../utils/errors';
import { maskCNPJ, maskCPF, maskPhone } from '../../../utils/masks';
import styles from './MeuPerfilPage.module.css';

const SECTION_TITLE = {
  usuario: 'Dados cadastrais do cidadão',
  ong: 'Dados de contato da organização',
  empresa: 'Dados cadastrais e endereço de retirada da empresa',
};

const ROLE_BADGE_VARIANT = {
  empresa: 'sky',
  ong: 'mint',
  usuario: 'amber',
};

function toFormValues(profile, role) {
  const values = {
    nome: profile.nome || '',
    email: profile.email || '',
    telefone: maskPhone(profile.telefone || ''),
  };
  if (role === 'empresa') values.endereco = profile.endereco || '';
  return values;
}

async function removeImageSilently(publicId) {
  if (!publicId) return;
  try {
    await mediaService.removeImage(publicId);
  } catch {
    // best-effort
  }
}

export function MeuPerfilPage() {
  const { user, role, updateUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [draftFoto, setDraftFoto] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(getPerfilSchemaByRole(role)),
    defaultValues: { nome: '', email: '', telefone: '', endereco: '' },
  });

  const userId = user?.id;

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const data = await perfilService.getProfile(role, userId);
        if (!active) return;
        setLoadError('');
        setProfile(data);
        setDraftFoto(data.foto || null);
        reset(toFormValues(data, role));
      } catch (error) {
        if (active) {
          setProfile(null);
          setLoadError(normalizeError(error, 'Não foi possível carregar o perfil.').message);
        }
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [role, userId, reset]);

  const handleEdit = () => setIsEditing(true);

  const handleCancel = useCallback(async () => {
    if (!profile) return;
    if (draftFoto && draftFoto.publicId !== profile.foto?.publicId) {
      await removeImageSilently(draftFoto.publicId);
    }
    setDraftFoto(profile.foto || null);
    reset(toFormValues(profile, role));
    setIsEditing(false);
  }, [profile, draftFoto, reset, role]);

  const handleFotoChange = async (asset) => {
    if (draftFoto && draftFoto.publicId !== profile?.foto?.publicId) {
      await removeImageSilently(draftFoto.publicId);
    }
    setDraftFoto(asset);
  };

  const onSubmit = async (values) => {
    try {
      const payload = { ...values, foto: draftFoto };
      const updated = await perfilService.updateProfile(role, userId, payload);
      const previousPublicId = profile.foto?.publicId;

      updateUser(updated);
      setProfile(updated);
      setDraftFoto(updated.foto || null);
      reset(toFormValues(updated, role));
      setIsEditing(false);

      if (previousPublicId && previousPublicId !== updated.foto?.publicId) {
        removeImageSilently(previousPublicId);
      }
      toast.success('Perfil atualizado com sucesso!');
    } catch (error) {
      const appError = normalizeError(error, 'Não foi possível atualizar o perfil.');
      if (appError.fieldErrors) {
        Object.entries(appError.fieldErrors).forEach(([field, message]) =>
          setError(field, { type: 'server', message })
        );
      }
      toast.error(appError.message);
    }
  };

  if (loadError) {
    return (
      <div className={styles.page}>
        <Card variant="auth" padding="lg" title="Meu Perfil">
          <p role="alert" className={styles.errorText}>
            {loadError}
          </p>
        </Card>
      </div>
    );
  }

  const currentProfile =
    profile && Number(profile.id) === Number(userId) && profile.tipo === role ? profile : null;

  if (!currentProfile) {
    return (
      <div className={styles.centered}>
        <Spinner size="lg" label="Carregando perfil..." />
      </div>
    );
  }

  const fotoUrl = isEditing ? draftFoto?.url : profile.foto?.url;
  const phoneRegister = register('telefone');
  const roleLabel = ROLE_LABELS[role] || role;

  return (
    <div className={styles.page}>
      <Card variant="auth" padding="lg" className={styles.profileCard}>
        <div className={styles.profileTop}>
          <div className={styles.identityRow}>
            {!isEditing && (
              <div className={styles.avatarFrame}>
                <SafeImage
                  src={fotoUrl}
                  alt={`Foto de perfil de ${profile.nome}`}
                  fallbackType="avatar"
                  eager
                  className={styles.avatar}
                />
              </div>
            )}
            <div className={styles.identityText}>
              <Badge variant={ROLE_BADGE_VARIANT[role] || 'mint'}>Conta · {roleLabel}</Badge>
              <h1 className={styles.title}>Meu Perfil</h1>
              <p className={styles.subtitle}>{SECTION_TITLE[role]}</p>
            </div>
          </div>

          {!isEditing && (
            <Button
              key="editar"
              type="button"
              variant="brand"
              onClick={(event) => {
                event.preventDefault();
                handleEdit();
              }}
            >
              <Edit3 size={15} aria-hidden="true" />
              Editar perfil
            </Button>
          )}
        </div>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          {isEditing && (
            <ImageUpload
              label="Foto de perfil"
              folder="perfis"
              value={draftFoto}
              onChange={handleFotoChange}
              onUploadingChange={setIsUploading}
              disabled={isSubmitting}
            />
          )}

          <div className={styles.grid}>
            <Input
              label="Nome"
              readOnly={!isEditing}
              error={errors.nome?.message}
              {...register('nome')}
            />
            <Input
              label="E-mail"
              type="email"
              readOnly={!isEditing}
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Telefone"
              inputMode="tel"
              readOnly={!isEditing}
              error={errors.telefone?.message}
              {...phoneRegister}
              onChange={(event) => {
                setValue('telefone', maskPhone(event.target.value), { shouldValidate: true });
              }}
            />

            {role === 'usuario' && (
              <Input
                label="CPF (somente leitura)"
                value={maskCPF(profile.cpf || '')}
                helperText="Documento vinculado à titularidade da conta."
                readOnly
                disabled
              />
            )}

            {role === 'empresa' && (
              <>
                <Input
                  label="CNPJ / MEI (somente leitura)"
                  value={maskCNPJ(profile.cnpjMei || '')}
                  helperText="Documento empresarial verificado no cadastro."
                  readOnly
                  disabled
                />
                <div className={styles.fullSpan}>
                  <Input
                    label="Endereço"
                    readOnly={!isEditing}
                    error={errors.endereco?.message}
                    {...register('endereco')}
                  />
                </div>
              </>
            )}
          </div>

          {isEditing && (
            <div className={styles.actions}>
              <Button
                type="button"
                variant="secondary"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button
                key="salvar"
                type="submit"
                variant="brand"
                isLoading={isSubmitting}
                disabled={isUploading}
              >
                Salvar alterações
              </Button>
            </div>
          )}
        </form>

        {/* Card #F5F8FC 20px interno de Segurança / Alterar Senha */}
        <div className={styles.securityBox}>
          <div className={styles.securityInfo}>
            <div className={styles.securityTitleRow}>
              <span className={styles.securityIcon} aria-hidden="true">
                <ShieldCheck size={18} />
              </span>
              <div>
                <h2 className={styles.securityTitle}>Segurança e Senha</h2>
                <p className={styles.securityHint}>
                  Atualize periodicamente a senha da sua conta mantendo sua sessão protegida.
                </p>
              </div>
            </div>
          </div>

          <div className={styles.securityActions}>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/recuperar-senha', { state: { fromProfile: true } })}
            >
              <KeyRound size={15} aria-hidden="true" />
              Alterar Senha
            </Button>
          </div>
        </div>

        {role === 'empresa' && (
          <div className={styles.shortcutRow}>
            <Lock size={14} aria-hidden="true" />
            <span>
              Deseja gerenciar seus lotes publicados?{' '}
              <Link to="/app/empresa/alimentos" className={styles.shortcutLink}>
                Ir para Meus Alimentos
              </Link>
            </span>
          </div>
        )}
      </Card>
    </div>
  );
}
