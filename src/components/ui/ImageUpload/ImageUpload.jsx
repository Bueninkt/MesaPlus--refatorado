import { useId, useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { mediaService } from '../../../services/mediaService';
import { Button } from '../Button/Button';
import { SafeImage } from '../SafeImage/SafeImage';
import { Spinner } from '../Spinner/Spinner';
import styles from './ImageUpload.module.css';

const ACCEPTED_TYPES = 'image/png,image/jpeg,image/webp';

export function ImageUpload({
  value = null,
  onChange,
  folder = 'alimentos',
  label = 'Foto',
  error,
  disabled = false,
  onUploadingChange,
  className = '',
}) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const displayError = uploadError || error;
  const isDisabled = disabled || isUploading;
  const fallbackType = folder === 'perfis' ? 'avatar' : 'alimento';

  async function handleFile(file) {
    if (!file || isDisabled) return;

    setUploadError('');
    setIsUploading(true);
    onUploadingChange?.(true);

    try {
      const asset = await mediaService.uploadImage(file, { folder });
      onChange?.(asset);
    } catch (err) {
      const message = err?.message || 'Não foi possível enviar a imagem.';
      setUploadError(message);
      toast.error(message);
    } finally {
      setIsUploading(false);
      onUploadingChange?.(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }

  function handleInputChange(event) {
    const file = event.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    if (isDisabled) return;

    const file = event.dataTransfer?.files?.[0];
    if (file) {
      handleFile(file);
    }
  }

  function handleDragOver(event) {
    event.preventDefault();
    if (!isDisabled) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleRemove() {
    if (isDisabled) return;
    setUploadError('');
    onChange?.(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }

  function handleTriggerClick() {
    if (isDisabled) return;
    inputRef.current?.click();
  }

  return (
    <div className={`${styles.field} ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ACCEPTED_TYPES}
        onChange={handleInputChange}
        disabled={isDisabled}
        className={styles.hiddenInput}
      />

      {value?.url ? (
        <div className={`${styles.previewCard} ${displayError ? styles.errorBorder : ''}`.trim()}>
          <div
            className={`${styles.previewImageWrapper} ${folder === 'perfis' ? styles.previewAvatarWrapper : ''}`.trim()}
          >
            <SafeImage
              src={value.url}
              alt="Pré-visualização da imagem"
              fallbackType={fallbackType}
              eager
              className={styles.previewImage}
            />
            {isUploading && (
              <div className={styles.uploadingOverlay}>
                <Spinner size="md" label="Enviando imagem..." />
                <span>Processando imagem...</span>
              </div>
            )}
          </div>
          <div className={styles.previewActions}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleTriggerClick}
              disabled={isDisabled}
            >
              <Upload size={14} aria-hidden="true" />
              Alterar foto
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleRemove}
              disabled={isDisabled}
            >
              <Trash2 size={14} aria-hidden="true" />
              Remover
            </Button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={isDisabled ? -1 : 0}
          aria-disabled={isDisabled || undefined}
          onClick={handleTriggerClick}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              handleTriggerClick();
            }
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={[
            styles.dropzone,
            isDragging ? styles.dragging : '',
            displayError ? styles.errorBorder : '',
            isDisabled ? styles.disabled : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {isUploading ? (
            <div className={styles.loadingState}>
              <Spinner size="md" label="Enviando imagem..." />
              <span>Comprimindo e enviando imagem...</span>
            </div>
          ) : (
            <>
              <span className={styles.dropzoneIconWrap} aria-hidden="true">
                <ImagePlus size={24} className={styles.dropzoneIcon} />
              </span>
              <p className={styles.dropzoneTitle}>
                Clique para selecionar ou arraste uma imagem aqui
              </p>
              <p className={styles.dropzoneHint}>PNG, JPEG ou WEBP (máx. 5 MB)</p>
            </>
          )}
        </div>
      )}

      {displayError && (
        <span role="alert" className={styles.error}>
          {displayError}
        </span>
      )}
    </div>
  );
}
