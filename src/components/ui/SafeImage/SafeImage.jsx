import { useState } from 'react';
import { resolveFallbackImage } from '../../../config/mediaPresets';

/**
 * Wrapper resiliente de <img> com fallback automático para SVG local.
 * @param {Object} props
 * @param {string | null | undefined} props.src
 * @param {string} [props.alt]
 * @param {'alimento' | 'avatar'} [props.fallbackType='alimento']
 * @param {boolean} [props.eager=false]
 * @param {string} [props.className]
 */
export function SafeImage({
  src,
  alt = '',
  fallbackType = 'alimento',
  eager = false,
  className = '',
  onError,
  ...imgProps
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const fallbackSrc = resolveFallbackImage(fallbackType);
  const effectiveSrc = !src || failedSrc === src ? fallbackSrc : src;

  function handleError(event) {
    if (effectiveSrc !== fallbackSrc) {
      setFailedSrc(src || '__empty__');
    }
    onError?.(event);
  }

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={handleError}
      className={className}
      {...imgProps}
    />
  );
}
