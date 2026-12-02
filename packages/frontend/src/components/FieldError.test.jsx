import { render, screen } from '@testing-library/react';

import FieldError from './FieldError';

describe('FieldError', () => {
  it('renders a single message as an alert with the given id', () => {
    render(<FieldError id="name-error" message="Name is required" />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Name is required');
    expect(alert).toHaveAttribute('id', 'name-error');
  });

  it('joins several messages into one sentence list', () => {
    render(<FieldError id="password-error" message={['Too short', 'Needs a number']} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Too short. Needs a number');
  });
});
