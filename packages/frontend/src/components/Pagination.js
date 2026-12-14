import PropTypes from 'prop-types';

import Button from './ui/Button';

const Pagination = ({ onPageChange, page, totalPages }) => {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-5 flex items-center justify-center gap-3">
      <Button disabled={page <= 1} onClick={() => onPageChange(page - 1)} variant="secondary">
        Previous
      </Button>
      <span className="tabular-nums">
        Page {page} of {totalPages}
      </span>
      <Button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} variant="secondary">
        Next
      </Button>
    </nav>
  );
};

Pagination.propTypes = {
  onPageChange: PropTypes.func.isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired
};

export default Pagination;
