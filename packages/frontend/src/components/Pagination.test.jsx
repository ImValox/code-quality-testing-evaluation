import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Pagination from './Pagination';

describe('Pagination', () => {
  it('renders nothing when there is a single page', () => {
    const { container } = render(<Pagination onPageChange={jest.fn()} page={1} totalPages={1} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('shows the current page and disables the unavailable buttons', () => {
    render(<Pagination onPageChange={jest.fn()} page={1} totalPages={3} />);

    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  });

  it('asks for the previous and next pages', async () => {
    const onPageChange = jest.fn();
    render(<Pagination onPageChange={onPageChange} page={2} totalPages={3} />);

    await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(onPageChange.mock.calls).toEqual([[1], [3]]);
  });
});
