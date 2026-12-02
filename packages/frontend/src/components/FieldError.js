import PropTypes from 'prop-types';

// Message d'erreur de validation affiché sous un champ, relié au champ via aria-describedby.
const FieldError = ({ id, message }) => (
  <p className="text-sm text-danger" id={id} role="alert">
    {Array.isArray(message) ? message.join('. ') : message}
  </p>
);

FieldError.propTypes = {
  id: PropTypes.string.isRequired,
  message: PropTypes.oneOfType([PropTypes.string, PropTypes.arrayOf(PropTypes.string)]).isRequired
};

export default FieldError;
