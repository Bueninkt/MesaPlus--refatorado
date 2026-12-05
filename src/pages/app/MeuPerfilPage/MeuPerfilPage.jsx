import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button, Card, ImageUpload, Input, Spinner } from '../../../components/ui';
import placeholderAvatar from '../../../assets/images/placeholder-avatar.svg';
import { useAuth } from '../../../hooks/useAuth';
import { getPerfilSchemaByRole } from '../../../schemas/perfilSchemas';
import { mediaService } from '../../../services/mediaService';
import { perfilService } from '../../../services/perfilService';
import { normalizeError } from '../../../utils/errors';
import { maskCNPJ, maskCPF, maskPhone } from '../../../utils/masks';
import styles from './MeuPerfilPage.module.css';

const SECTION_TITLE = {
  usuario: 'Dados da conta',
  ong: 'Dados de contato',
  empresa: 'Dados da empresa',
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
    setProfile(null);
    setLoadError('');
    perfilService
      .getProfile(role, userId)
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setDraftFoto(data.foto || null);
        reset(toFormValues(data, role));
      })
      .catch((error) => {
        if (active) setLoadError(normalizeError(error, 'Não foi possível carregar o perfil.').message);
      });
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
    // descarta upload temporário anterior ainda não salvo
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
      <Card title="Meu Perfil">
        <p role="alert">{loadError}</p>
      </Card>
    );
  }

  if (!profile) {
    return (
      <div className={styles.centered}>
        <Spinner size="lg" label="Carregando perfil..." />
      </div>
    );
  }

  const fotoUrl = (isEditing ? draftFoto?.url : profile.foto?.url) || placeholderAvatar;
  const phoneRegister = register('telefone');

  return (
    <div className={styles.page}>
      <Card title="Meu Perfil" subtitle={SECTION_TITLE[role]}>
        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          {isEditing ? (
            <ImageUpload
              label="Foto de perfil"
              folder="perfis"
              value={draftFoto}
              onChange={handleFotoChange}
              onUploadingChange={setIsUploading}
              disabled={isSubmitting}
            />
          ) : (
            <div className={styles.avatarRow}>
              <img src={fotoUrl} alt="Foto de perfil" className={styles.avatar} />
            </div>
          )}

          <div className={styles.grid}>
            <Input label="Nome" readOnly={!isEditing} error={errors.nome?.message} {...register('nome')} />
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
              <Input label="CPF" value={maskCPF(profile.cpf || '')} readOnly disabled />
            )}
            {role === 'empresa' && (
              <>
                <Input label="CNPJ/MEI" value={maskCNPJ(profile.cnpjMei || '')} readOnly disabled />
                <Input
                  label="Endereço"
                  readOnly={!isEditing}
                  error={errors.endereco?.message}
                  {...register('endereco')}
                />
              </>
            )}
          </div>

          <div className={styles.actions}>
            {isEditing ? (
              <>
                <Button key="salvar" type="submit" isLoading={isSubmitting} disabled={isUploading}>
                  Salvar
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel} disabled={isSubmitting}>
                  Cancelar
                </Button>
              </>
            ) : (
              <Button
                key="editar"
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  handleEdit();
                }}
              >
                Editar
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Card title="Segurança">
        <div className={styles.security}>
          <p className={styles.hint}>Altere a senha da sua conta.</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/recuperar-senha', { state: { fromProfile: true } })}
          >
            Alterar Senha
          </Button>
        </div>
        {role === 'empresa' && (
          <p className={styles.hint}>
            <Link to="/app/empresa/alimentos">Gerenciar meus alimentos</Link>
          </p>
        )}
      </Card>
    </div>
  );
}
