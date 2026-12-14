import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import Pagination from '../components/Pagination';
import StockMeter from '../components/StockMeter';
import Alert from '../components/ui/Alert';
import { buttonClasses } from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { useDebounce } from '../hooks/useDebounce';
import { getCategories } from '../services/api';
import { useProductStore } from '../stores/productStore';
import { isAdmin } from '../utils/roles';

const PAGE_SIZE = 9;

const ProductList = () => {
  const rawProducts = useProductStore((state) => state.products);
  const error = useProductStore((state) => state.error);
  const pagination = useProductStore((state) => state.pagination);
  const fetchProducts = useProductStore((state) => state.fetchProducts);
  const resetProducts = useProductStore((state) => state.reset);
  const [searchTerm, setSearchTerm] = useState('');
  const [sort, setSort] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const debouncedSearch = useDebounce(searchTerm.trim());
  const debouncedMinPrice = useDebounce(minPrice);
  const debouncedMaxPrice = useDebounce(maxPrice);

  useEffect(() => {
    const params = { limit: PAGE_SIZE, page };
    if (categoryFilter) params.category = categoryFilter;
    if (debouncedSearch) params.q = debouncedSearch;
    if (debouncedMinPrice) params.minPrice = debouncedMinPrice;
    if (debouncedMaxPrice) params.maxPrice = debouncedMaxPrice;
    if (sort) {
      const [column, order] = sort.split('-');
      params.sort = column;
      params.order = order;
    }
    fetchProducts(params);
  }, [fetchProducts, page, categoryFilter, debouncedSearch, debouncedMinPrice, debouncedMaxPrice, sort]);

  // Revient à la première page quand les critères changent.
  useEffect(() => {
    setPage(1);
  }, [categoryFilter, debouncedSearch, debouncedMinPrice, debouncedMaxPrice, sort]);

  // Vide le store en quittant la page (ou après un crash) pour ne pas réafficher des données périmées.
  useEffect(() => resetProducts, [resetProducts]);

  const products = useMemo(
    () =>
      rawProducts.map((item) => ({
        ...item,
        stockStatus: item.stock === 0 ? 'out' : item.stock < 10 ? 'low' : 'available'
      })),
    [rawProducts]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (!stockFilter) return true;

      const stockNum = parseInt(product.stock);

      switch (stockFilter) {
        case 'out':
          return stockNum === 0 && product.stockStatus === 'out';
        case 'low':
          return stockNum > 0 && stockNum < 10 && product.stockStatus === 'low';
        case 'available':
          return stockNum >= 10 && product.stockStatus === 'available';
        default:
          return true;
      }
    });
  }, [products, stockFilter]);

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h2>Products</h2>
        {isAdmin() && (
          <Link className={buttonClasses('primary')} to="/add-product">
            Add Product
          </Link>
        )}
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:flex">
        <Input
          className="col-span-2 sm:flex-1"
          hideLabel
          label="Search products"
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search products..."
          type="text"
          value={searchTerm}
        />
        <Input
          hideLabel
          label="Minimum price"
          min="0"
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="Min price"
          type="number"
          value={minPrice}
        />
        <Input
          hideLabel
          label="Maximum price"
          min="0"
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max price"
          type="number"
          value={maxPrice}
        />
        <Select
          hideLabel
          label="Filter by category"
          onChange={(e) => setCategoryFilter(e.target.value)}
          value={categoryFilter}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
        <Select hideLabel label="Filter by stock" onChange={(e) => setStockFilter(e.target.value)} value={stockFilter}>
          <option value="">All Stock</option>
          <option value="out">Out of Stock</option>
          <option value="low">Low Stock</option>
          <option value="available">Available</option>
        </Select>
        <Select hideLabel label="Sort products" onChange={(e) => setSort(e.target.value)} value={sort}>
          <option value="">Default order</option>
          <option value="name-asc">Name (A-Z)</option>
          <option value="price-asc">Price (low to high)</option>
          <option value="price-desc">Price (high to low)</option>
          <option value="stock-desc">Stock (high to low)</option>
        </Select>
      </div>

      {error && (
        <div className="mb-5">
          <Alert>{error}</Alert>
        </div>
      )}

      <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5 p-0">
        {filteredProducts.map((product) => (
          <Card as="li" className="flex flex-col gap-2" key={product.id}>
            <h3>{product.name}</h3>
            {product.category_name && <p className="text-sm text-ink-muted">{product.category_name}</p>}
            <p className="tabular-nums text-ink-muted">Price: ${product.price}</p>
            <StockMeter status={product.stockStatus} stock={product.stock} />
          </Card>
        ))}
      </ul>

      {filteredProducts.length === 0 && (
        <p className="text-center text-ink-muted">No products found matching your criteria</p>
      )}

      {pagination && <Pagination onPageChange={setPage} page={pagination.page} totalPages={pagination.totalPages} />}
    </section>
  );
};

export default ProductList;
