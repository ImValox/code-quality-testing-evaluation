import PropTypes from 'prop-types';
import { useLocation } from 'react-router-dom';

import ErrorBoundary from './ErrorBoundary';

// Error Boundary d'une section de l'application, réinitialisé à chaque changement de page.
const SectionBoundary = ({ children, name }) => {
  const { pathname } = useLocation();

  return (
    <ErrorBoundary level="section" name={name} resetKeys={[pathname]}>
      {children}
    </ErrorBoundary>
  );
};

SectionBoundary.propTypes = {
  children: PropTypes.node,
  name: PropTypes.string.isRequired
};

export default SectionBoundary;
