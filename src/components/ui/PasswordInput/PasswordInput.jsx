import { forwardRef, useId, useState } from 'react';
import { Check, Eye, EyeOff, X } from 'lucide-react';
import { getPasswordCriteria } from '../../../schemas/authSchemas';
import styles from './PasswordInput.module.css';

const PASSWORD_CRITERIA_ITEMS = [
  { key: 'length', label: 'Entre 10 e 14 caracteres' },
  { key: 'uppercase', label: 'Pelo menos 1 letra maiúscula' },
  { key: 'lowercase', label: 'Pelo menos 1 letra minúscula' },
  { key: 'specialChar', label: 'Pelo menos 1 caractere especial (ex.: ! @ # $ %)' },
];

/**
 * Campo de senha reutilizável com toggle de visibilidade e checklist opcional de critérios
 * em tempo real (compatível com react-hook-form via forwardRef).
 */
export const PasswordInput = forwardRef(function PasswordInput(
  {
    label,
    error,
    helperText,
    showCriteria = false,
    value,
    criteriaValue,
    confirmValue,
    onChange,
    id,
    className = '',
    ...rest
  },
  ref
) {
  const [visible, setVisible] = useState(false);
  const [internalValue, setInternalValue] = useState('');
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = error ? `${inputId}-error` : undefined;
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const criteriaId = showCriteria ? `${inputId}-criteria` : undefined;
  const describedBy = [errorId, helperId, criteriaId].filter(Boolean).join(' ') || undefined;

  const currentPassword =
    criteriaValue !== undefined ? criteriaValue : value !== undefined ? value : internalValue;
  const criteria = showCriteria ? getPasswordCriteria(currentPassword, confirmValue ?? '') : null;
  const criteriaItems =
    confirmValue !== undefined
      ? [...PASSWORD_CRITERIA_ITEMS, { key: 'match', label: 'As senhas coincidem' }]
      : PASSWORD_CRITERIA_ITEMS;

  const handleChange = (event) => {
    if (value === undefined && criteriaValue === undefined) {
      setInternalValue(event.target.value);
    }
    if (onChange) {
      onChange(event);
    }
  };

  return (
    <div className={`${styles.field} ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      <div className={styles.control}>
        <input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={`${styles.input} ${error ? styles.inputError : ''}`.trim()}
          value={value}
          onChange={handleChange}
          {...rest}
        />
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-pressed={visible}
          aria-controls={inputId}
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <span id={errorId} role="alert" className={styles.error}>
          {error}
        </span>
      )}
      {!error && helperText && (
        <span id={helperId} className={styles.helper}>
          {helperText}
        </span>
      )}
      {showCriteria && criteria && (
        <ul
          id={criteriaId}
          className={styles.criteriaList}
          aria-label="Critérios da senha"
          aria-live="polite"
        >
          {criteriaItems.map(({ key, label: itemLabel }) => {
            const met = Boolean(criteria[key]);
            return (
              <li
                key={key}
                className={`${styles.criteriaItem} ${met ? styles.criteriaOk : styles.criteriaPending}`}
              >
                {met ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                <span>{itemLabel}</span>
                <span className="sr-only">{met ? '(atendido)' : '(pendente)'}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
});
