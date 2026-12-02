import PropTypes from 'prop-types';

// Message d'erreur de validation affiché sous un champ, relié au champ via aria-describedby.
const FieldError = ({ id, message }) => (
  <p id={id} role="alert" style={{ color: '#b71c1c', fontSize: '0.875rem', margin: '-10px 0 0' }}>
    {Array.isArray(message) ? message.join('. ') : message}
  </p>
);

FieldError.propTypes = {
  id: PropTypes.string.isRequired,
  message: PropTypes.oneOfType([PropTypes.string, PropTypes.arrayOf(PropTypes.string)]).isRequired
};

export default FieldError;
