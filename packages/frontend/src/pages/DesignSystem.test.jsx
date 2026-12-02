import { render, screen, within } from '@testing-library/react';

import tokens from '../design/tokens';
import DesignSystem from './DesignSystem';

describe('DesignSystem page', () => {
  beforeEach(() => {
    render(<DesignSystem />);
  });

  it('documents every color token with its value', () => {
    const colors = screen.getByRole('heading', { name: 'Colors' }).parentElement;

    expect(within(colors).getByText('brand')).toBeInTheDocument();
    expect(within(colors).getByText('brand-soft')).toBeInTheDocument();
    expect(within(colors).getByText('paper')).toBeInTheDocument();
    expect(within(colors).getByText(tokens.colors.brand.DEFAULT)).toBeInTheDocument();
    expect(within(colors).getByText('Main actions, available stock')).toBeInTheDocument();
    const swatchCount = Object.values(tokens.colors).reduce(
      (count, value) => count + (typeof value === 'string' ? 1 : Object.keys(value).length),
      0
    );
    expect(within(colors).getAllByRole('listitem')).toHaveLength(swatchCount);
  });

  it('shows the type scale and every base component', () => {
    expect(screen.getByRole('heading', { level: 1, name: 'Design system' })).toBeInTheDocument();
    expect(screen.getByText('Heading 1, 30px bold')).toBeInTheDocument();
    ['Save product', 'Cancel', 'Delete product', 'Saving…'].forEach((name) =>
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    );
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    expect(screen.getByLabelText('Price')).toHaveAccessibleDescription('Price must be positive');
    expect(screen.getByRole('combobox', { name: 'Stock filter' })).toBeInTheDocument();
    const cards = screen.getByRole('heading', { name: 'Cards and stock levels' }).parentElement;
    ['In stock', 'Low stock', 'Out of stock'].forEach((label) =>
      expect(within(cards).getByText(label)).toBeInTheDocument()
    );
  });
});
