import PropTypes from 'prop-types';
import { useId } from 'react';

import { fieldClasses } from './Input';

// Liste déroulante libellée, avec le même style que Input.
const Select = ({ children, className = '', hideLabel = false, label, ...props }) => {
  const id = useId();

  return (
    <div className={`flex flex-col gap-1 ${className}`.trim()}>
      <label className={hideLabel ? 'sr-only' : 'text-sm font-semibold'} htmlFor={id}>
        {label}
      </label>
      <select className={fieldClasses} id={id} {...props}>
        {children}
      </select>
    </div>
  );
};

Select.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  hideLabel: PropTypes.bool,
  label: PropTypes.string.isRequired
};

export default Select;
