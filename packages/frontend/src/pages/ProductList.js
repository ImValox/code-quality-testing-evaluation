import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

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

const ProductList = () => {
  const rawProducts = useProductStore((state) => state.products);
  const error = useProductStore((state) => state.error);
  const fetchProducts = useProductStore((state) => state.fetchProducts);
  const resetProducts = useProductStore((state) => state.reset);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceFilter, setPriceFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const debouncedSearch = useDebounce(searchTerm.trim());

  useEffect(() => {
    const params = {};
    if (categoryFilter) params.category = categoryFilter;
    if (debouncedSearch) params.q = debouncedSearch;
    fetchProducts(params);
  }, [fetchProducts, categoryFilter, debouncedSearch]);

  // Vide le store en quittant la page (ou après un crash) pour ne pas réafficher des données périmées.
  useEffect(() => resetProducts, [resetProducts]);

  const products = useMemo(
    () =>
      rawProducts.map((item) => ({
        ...item,
        priceCategory: item.price < 50 ? 'cheap' : item.price < 100 ? 'medium' : 'expensive',
        stockStatus: item.stock === 0 ? 'out' : item.stock < 10 ? 'low' : 'available'
      })),
    [rawProducts]
  );

  const filteredProducts = useMemo(() => {
    const priceFiltered = products.filter((product) => {
      if (!priceFilter) return true;

      const price = parseFloat(product.price);
      switch (priceFilter) {
        case 'low':
          return price < 50 && product.priceCategory === 'cheap';
        case 'medium':
          return price >= 50 && price < 100 && product.priceCategory === 'medium';
        case 'high':
          return price >= 100 && product.priceCategory === 'expensive';
        default:
          return true;
      }
    });

    return priceFiltered.filter((product) => {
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
  }, [products, priceFilter, stockFilter]);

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
        <Select hideLabel label="Filter by price" onChange={(e) => setPriceFilter(e.target.value)} value={priceFilter}>
          <option value="">All Prices</option>
          <option value="low">Low (&lt; $50)</option>
          <option value="medium">Medium ($50 - $100)</option>
          <option value="high">High (&gt; $100)</option>
        </Select>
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
    </section>
  );
};

export default ProductList;
