import { render, screen } from '@testing-library/react';

import StockMeter from './StockMeter';

const fillWidth = () => screen.getByTestId('stock-meter-fill').style.width;

describe('StockMeter', () => {
  it.each([
    ['available', 42, 'In stock', 'bg-brand', '100%'],
    ['low', 5, 'Low stock', 'bg-warning', '25%'],
    ['out', 0, 'Out of stock', 'bg-danger', '0%']
  ])('shows a %s stock of %i', (status, stock, label, barClass, width) => {
    render(<StockMeter status={status} stock={stock} />);

    expect(screen.getByText(`Stock: ${stock}`)).toBeInTheDocument();
    expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByTestId('stock-meter-fill')).toHaveClass(barClass);
    expect(fillWidth()).toBe(width);
  });

  it('fills the gauge proportionally up to 20 units', () => {
    render(<StockMeter status="available" stock={15} />);

    expect(fillWidth()).toBe('75%');
  });

  it('handles a stock sent as text, negative or unreadable', () => {
    const { rerender } = render(<StockMeter status="low" stock="8" />);
    expect(fillWidth()).toBe('40%');

    rerender(<StockMeter status="out" stock={-3} />);
    expect(fillWidth()).toBe('0%');

    rerender(<StockMeter status="out" stock="n/a" />);
    expect(fillWidth()).toBe('0%');
  });

  it('falls back to "In stock" for an unknown status', () => {
    render(<StockMeter stock={12} />);

    expect(screen.getByText('In stock')).toBeInTheDocument();
  });

  it('hides the decorative gauge from assistive technologies', () => {
    render(<StockMeter status="low" stock={3} />);

    expect(screen.getByTestId('stock-meter-fill').parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});
