import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import FieldError from '../components/FieldError';
import { createProduct } from '../services/api';
import { validateProduct } from '../utils/validation';

// Un champ numérique vide doit être invalide (Number('') vaut 0).
const toNumber = (value) => (value === '' ? Number.NaN : Number(value));

const AddProduct = () => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { errors, valid } = validateProduct({ name, price: toNumber(price), stock: toNumber(stock) });
    setFieldErrors(errors);
    if (!valid) return;

    try {
      await createProduct({
        name,
        price: price,
        stock: stock
      });
      navigate('/products');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create product');
      console.error('Error creating product:', err);
    }
  };

  return (
    <div
      style={{
        borderRadius: '8px',
        boxShadow: '0 0 10px rgba(0,0,0,0.1)',
        margin: '0 auto',
        maxWidth: '400px',
        padding: '20px'
      }}
    >
      <h2 style={{ marginBottom: '20px', textAlign: 'center' }}>Add New Product</h2>

      {error && (
        <div
          style={{
            backgroundColor: '#ffebee',
            borderRadius: '4px',
            color: '#b71c1c',
            marginBottom: '10px',
            padding: '10px'
          }}
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px'
        }}
      >
        <label style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          Product Name
          <input
            aria-describedby={fieldErrors.name ? 'product-name-error' : undefined}
            aria-invalid={Boolean(fieldErrors.name)}
            onChange={(e) => setName(e.target.value)}
            placeholder="Product Name"
            style={{
              border: '1px solid #ddd',
              borderRadius: '4px',
              padding: '8px'
            }}
            type="text"
            value={name}
          />
        </label>
        {fieldErrors.name && <FieldError id="product-name-error" message={fieldErrors.name} />}

        <label style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          Price
          <input
            aria-describedby={fieldErrors.price ? 'product-price-error' : undefined}
            aria-invalid={Boolean(fieldErrors.price)}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Price"
            style={{
              border: '1px solid #ddd',
              borderRadius: '4px',
              padding: '8px'
            }}
            type="number"
            value={price}
          />
        </label>
        {fieldErrors.price && <FieldError id="product-price-error" message={fieldErrors.price} />}

        <label style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          Stock
          <input
            aria-describedby={fieldErrors.stock ? 'product-stock-error' : undefined}
            aria-invalid={Boolean(fieldErrors.stock)}
            onChange={(e) => setStock(e.target.value)}
            placeholder="Stock"
            style={{
              border: '1px solid #ddd',
              borderRadius: '4px',
              padding: '8px'
            }}
            type="number"
            value={stock}
          />
        </label>
        {fieldErrors.stock && <FieldError id="product-stock-error" message={fieldErrors.stock} />}

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => navigate('/products')}
            style={{
              backgroundColor: '#c62828',
              border: 'none',
              borderRadius: '4px',
              color: 'white',
              cursor: 'pointer',
              flex: 1,
              padding: '10px'
            }}
            type="button"
          >
            Cancel
          </button>

          <button
            style={{
              backgroundColor: '#2e7d32',
              border: 'none',
              borderRadius: '4px',
              color: 'white',
              cursor: 'pointer',
              flex: 1,
              padding: '10px'
            }}
            type="submit"
          >
            Add Product
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
