import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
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
    <Card className="mx-auto max-w-md">
      <h2 className="mb-5 text-center">Add New Product</h2>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        {error && <Alert>{error}</Alert>}
        <Input
          error={fieldErrors.name}
          label="Product Name"
          onChange={(e) => setName(e.target.value)}
          placeholder="Product Name"
          type="text"
          value={name}
        />
        <Input
          error={fieldErrors.price}
          label="Price"
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
          type="number"
          value={price}
        />
        <Input
          error={fieldErrors.stock}
          label="Stock"
          onChange={(e) => setStock(e.target.value)}
          placeholder="Stock"
          type="number"
          value={stock}
        />
        <div className="flex gap-3">
          <Button className="flex-1" onClick={() => navigate('/products')} variant="secondary">
            Cancel
          </Button>
          <Button className="flex-1" type="submit">
            Add Product
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default AddProduct;
