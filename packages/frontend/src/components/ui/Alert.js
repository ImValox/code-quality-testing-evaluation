import PropTypes from 'prop-types';

// Message d'erreur global d'un formulaire ou d'une page.
const Alert = ({ children }) => (
  <div className="rounded-control border border-solid border-danger bg-danger-soft px-4 py-3 text-danger" role="alert">
    {children}
  </div>
);

Alert.propTypes = {
  children: PropTypes.node.isRequired
};

export default Alert;
