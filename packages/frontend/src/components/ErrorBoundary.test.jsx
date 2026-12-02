import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PropTypes from 'prop-types';

import reloadPage from '../utils/reloadPage';
import ErrorBoundary from './ErrorBoundary';

jest.mock('../utils/reloadPage', () => jest.fn());

const Boom = ({ shouldThrow = true }) => {
  if (shouldThrow) throw new Error('Kaboom');
  return <p>Recovered</p>;
};

Boom.propTypes = { shouldThrow: PropTypes.bool };

describe('ErrorBoundary', () => {
  beforeEach(() => {
    // React et componentDidCatch loguent l'erreur attendue : on garde la sortie propre.
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('renders its children when nothing throws', () => {
    render(
      <ErrorBoundary>
        <p>All good</p>
      </ErrorBoundary>
    );

    expect(screen.getByText('All good')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  describe('global level (default)', () => {
    it('renders the fallback UI with the error message when a child throws', () => {
      render(
        <ErrorBoundary>
          <Boom />
        </ErrorBoundary>
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Something went wrong!' })).toBeInTheDocument();
      expect(screen.getByText('Error: Kaboom')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    });

    it('reloads the page from the fallback', async () => {
      render(
        <ErrorBoundary>
          <Boom />
        </ErrorBoundary>
      );

      await userEvent.click(screen.getByRole('button', { name: 'Reload Page' }));

      expect(reloadPage).toHaveBeenCalledTimes(1);
    });
  });

  describe('section level', () => {
    it('names the broken section and offers to try again', () => {
      render(
        <ErrorBoundary level="section" name="Product list">
          <Boom />
        </ErrorBoundary>
      );

      expect(screen.getByRole('heading', { name: 'Product list could not be displayed' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Reload Page' })).not.toBeInTheDocument();
    });

    it('renders the children again when "Try again" is clicked', async () => {
      let shouldThrow = true;
      const Flaky = () => <Boom shouldThrow={shouldThrow} />;
      render(
        <ErrorBoundary level="section" name="Product list">
          <Flaky />
        </ErrorBoundary>
      );

      shouldThrow = false;
      await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

      expect(screen.getByText('Recovered')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(reloadPage).not.toHaveBeenCalled();
    });

    it('shows the fallback again if the section still fails after "Try again"', async () => {
      render(
        <ErrorBoundary level="section" name="Product list">
          <Boom />
        </ErrorBoundary>
      );

      await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  describe('resetKeys', () => {
    const renderWithKeys = (resetKeys, shouldThrow) => (
      <ErrorBoundary level="section" name="Page" resetKeys={resetKeys}>
        <Boom shouldThrow={shouldThrow} />
      </ErrorBoundary>
    );

    it('resets the boundary when a reset key changes', () => {
      const { rerender } = render(renderWithKeys(['/products'], true));
      expect(screen.getByRole('alert')).toBeInTheDocument();

      rerender(renderWithKeys(['/users'], false));

      expect(screen.getByText('Recovered')).toBeInTheDocument();
    });

    it('keeps the fallback while the reset keys stay the same', () => {
      const { rerender } = render(renderWithKeys(['/products'], true));

      rerender(renderWithKeys(['/products'], false));

      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it('resets the boundary when a reset key is added', () => {
      const { rerender } = render(renderWithKeys(['/products'], true));

      rerender(renderWithKeys(['/products', 2], false));

      expect(screen.getByText('Recovered')).toBeInTheDocument();
    });
  });

  it('reports the error to onError and to the console', () => {
    const onError = jest.fn();
    render(
      <ErrorBoundary name="Product list" onError={onError}>
        <Boom />
      </ErrorBoundary>
    );

    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'Kaboom' }), expect.any(Object));
    expect(console.error).toHaveBeenCalledWith(
      'Error caught by Product list:',
      expect.objectContaining({ message: 'Kaboom' }),
      expect.any(String)
    );
  });

  it('hides the technical details in production', () => {
    const env = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      render(
        <ErrorBoundary>
          <Boom />
        </ErrorBoundary>
      );

      expect(screen.getByRole('heading', { name: 'Something went wrong!' })).toBeInTheDocument();
      expect(screen.queryByText('Error: Kaboom')).not.toBeInTheDocument();
    } finally {
      process.env.NODE_ENV = env;
    }
  });
});
