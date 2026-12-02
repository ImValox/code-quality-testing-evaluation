import PropTypes from 'prop-types';
import { useId } from 'react';

import FieldError from '../FieldError';

export const fieldClasses =
  'min-h-11 w-full rounded-control border border-solid border-line-field bg-surface px-3 py-2 text-ink placeholder:text-ink-muted aria-[invalid=true]:border-danger';

// Champ libellé : le message d'erreur est relié au champ (aria-describedby) et le marque invalide.
const Input = ({ className = '', error, hideLabel = false, label, ...props }) => {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={`flex flex-col gap-1 ${className}`.trim()}>
      <label className={hideLabel ? 'sr-only' : 'text-sm font-semibold'} htmlFor={id}>
        {label}
      </label>
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        className={fieldClasses}
        id={id}
        {...props}
      />
      {error && <FieldError id={errorId} message={error} />}
    </div>
  );
};

Input.propTypes = {
  className: PropTypes.string,
  error: PropTypes.oneOfType([PropTypes.string, PropTypes.arrayOf(PropTypes.string)]),
  hideLabel: PropTypes.bool,
  label: PropTypes.string.isRequired
};

export default Input;
