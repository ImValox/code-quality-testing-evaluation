import PropTypes from 'prop-types';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-4 py-2 font-semibold no-underline transition-colors hover:no-underline disabled:cursor-not-allowed disabled:opacity-60';

const variants = {
  danger: 'bg-danger text-on-danger hover:bg-danger-hover',
  primary: 'bg-brand text-on-brand hover:bg-brand-hover',
  secondary: 'border border-solid border-line-field bg-surface text-ink hover:bg-paper'
};

// Classes d'un bouton, réutilisables sur un lien (ex. : <Link className={buttonClasses('primary')}>).
export const buttonClasses = (variant = 'primary', className = '') =>
  [base, variants[variant], className].filter(Boolean).join(' ');

const Button = ({ children, className, type = 'button', variant = 'primary', ...props }) => (
  <button className={buttonClasses(variant, className)} type={type} {...props}>
    {children}
  </button>
);

Button.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  variant: PropTypes.oneOf(['primary', 'secondary', 'danger'])
};

export default Button;
