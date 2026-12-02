import PropTypes from 'prop-types';
import React from 'react';

import reloadPage from '../utils/reloadPage';

const haveKeysChanged = (previous = [], next = []) =>
  previous.length !== next.length || previous.some((key, index) => !Object.is(key, next[index]));

/**
 * Intercepte les erreurs de rendu de ses enfants et affiche une UI de secours.
 * - `level="global"` : dernier rempart de l'application, propose de recharger la page.
 * - `level="section"` : isole une section ; « Try again » la ré-affiche et tout changement
 *   de `resetKeys` (ex. : la route courante) la réinitialise automatiquement.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, hasError: false };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error, hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error(`Error caught by ${this.props.name}:`, error, errorInfo.componentStack);
    this.props.onError?.(error, errorInfo);
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && haveKeysChanged(prevProps.resetKeys, this.props.resetKeys)) {
      this.reset();
    }
  }

  reset() {
    this.setState({ error: null, hasError: false });
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isSection = this.props.level === 'section';
    // Le détail technique de l'erreur n'est utile qu'aux développeurs.
    const showDetails = process.env.NODE_ENV !== 'production';

    return (
      <div className="m-5 rounded border border-solid border-[#c62828] bg-[#ffebee] p-5" role="alert">
        <h2>{isSection ? `${this.props.name} could not be displayed` : 'Something went wrong!'}</h2>
        <p>
          {isSection
            ? 'The rest of the application still works. You can try again or go to another page.'
            : 'The application ran into an unexpected problem. Reloading the page usually fixes it.'}
        </p>
        {showDetails && <pre className="whitespace-pre-wrap text-[#b71c1c]">{this.state.error.toString()}</pre>}
        <button
          className="cursor-pointer rounded border-none bg-[#c62828] px-4 py-2 text-white"
          onClick={isSection ? this.reset : reloadPage}
          type="button"
        >
          {isSection ? 'Try again' : 'Reload Page'}
        </button>
      </div>
    );
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node,
  level: PropTypes.oneOf(['global', 'section']),
  name: PropTypes.string,
  onError: PropTypes.func,
  resetKeys: PropTypes.array
};

ErrorBoundary.defaultProps = {
  level: 'global',
  name: 'Application',
  resetKeys: []
};

export default ErrorBoundary;
