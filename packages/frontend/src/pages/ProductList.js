import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import StockMeter from '../components/StockMeter';
import Alert from '../components/ui/Alert';
import { buttonClasses } from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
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

  useEffect(() => {
    fetchProducts(categoryFilter ? { category: categoryFilter } : {});
  }, [fetchProducts, categoryFilter]);

  // Vide le store en quittant la page (ou après un crash) pour ne pas réafficher des données périmées.
  useEffect(() => resetProducts, [resetProducts]);

  const products = useMemo(
    () =>
      rawProducts.map((item) => ({
        ...item,
        priceCategory: item.price < 50 ? 'cheap' : item.price < 100 ? 'medium' : 'expensive',
        searchableText: `${item.name.toLowerCase()} ${item.price} ${item.stock}`,
        stockStatus: item.stock === 0 ? 'out' : item.stock < 10 ? 'low' : 'available'
      })),
    [rawProducts]
  );

  const filteredProducts = useMemo(() => {
    const searchFiltered = products.filter((product) => {
      if (!searchTerm) return true;

      const searchWords = searchTerm.toLowerCase().split(' ');

      const searchableWords = product.searchableText.split(' ');

      return searchWords.every((searchWord) =>
        searchableWords.some((word) => {
          const normalizedWord = word.toLowerCase().trim();
          const normalizedSearch = searchWord.toLowerCase().trim();

          // Levenshtein distance calculation for fuzzy matching
          const distance = Array(normalizedWord.length + 1)
            .fill(null)
            .map(() => Array(normalizedSearch.length + 1).fill(null));

          for (let i = 0; i <= normalizedWord.length; i++) {
            distance[i][0] = i;
          }

          for (let j = 0; j <= normalizedSearch.length; j++) {
            distance[0][j] = j;
          }

          for (let i = 1; i <= normalizedWord.length; i++) {
            for (let j = 1; j <= normalizedSearch.length; j++) {
              const cost = normalizedWord[i - 1] === normalizedSearch[j - 1] ? 0 : 1;

              distance[i][j] = Math.min(distance[i - 1][j] + 1, distance[i][j - 1] + 1, distance[i - 1][j - 1] + cost);
            }
          }

          // Allow for fuzzy matching with a threshold
          return distance[normalizedWord.length][normalizedSearch.length] <= 2;
        })
      );
    });

    const priceFiltered = searchFiltered.filter((product) => {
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
  }, [products, searchTerm, priceFilter, stockFilter]);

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
