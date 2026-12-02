import PropTypes from 'prop-types';

// Au-delà de ce niveau, la jauge est pleine (le stock est « faible » sous 10 unités).
const FULL_STOCK = 20;

const statuses = {
  available: { badge: 'bg-brand-soft text-brand-hover', bar: 'bg-brand', label: 'In stock' },
  low: { badge: 'bg-warning-soft text-warning', bar: 'bg-warning', label: 'Low stock' },
  out: { badge: 'bg-danger-soft text-danger', bar: 'bg-danger', label: 'Out of stock' }
};

// Niveau de stock d'un produit : quantité, statut en toutes lettres et jauge visuelle.
const StockMeter = ({ status, stock }) => {
  const { badge, bar, label } = statuses[status] ?? statuses.available;
  const fill = Math.min(Math.max(Number(stock) || 0, 0), FULL_STOCK) / FULL_STOCK;

  return (
    <div className="mt-auto flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold tabular-nums">Stock: {stock}</p>
        <span className={`rounded-full px-2 py-0.5 text-sm font-semibold ${badge}`}>{label}</span>
      </div>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className={`h-full rounded-full ${bar}`}
          data-testid="stock-meter-fill"
          style={{ width: `${fill * 100}%` }}
        />
      </div>
    </div>
  );
};

StockMeter.propTypes = {
  status: PropTypes.oneOf(['available', 'low', 'out']),
  stock: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired
};

export default StockMeter;
