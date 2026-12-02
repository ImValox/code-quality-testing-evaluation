import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import { registerUser } from '../services/api';
import { validateUser } from '../utils/validation';

const fields = [
  { label: 'First Name', name: 'firstname', type: 'text' },
  { label: 'Last Name', name: 'lastname', type: 'text' },
  { label: 'Username', name: 'username', type: 'text' },
  { label: 'Password', name: 'password', type: 'password' }
];

const Register = () => {
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    password: '',
    username: ''
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { errors, isValid } = validateUser(formData);
    setFieldErrors(errors);
    if (!isValid) return;

    try {
      await registerUser(formData);
      navigate('/products');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <Card className="mx-auto max-w-md">
      <h2 className="mb-5 text-center">Register</h2>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        {error && <Alert>{error}</Alert>}
        {fields.map(({ label, name, type }) => (
          <Input
            error={fieldErrors[name]}
            key={name}
            label={label}
            name={name}
            onChange={handleChange}
            placeholder={label}
            type={type}
            value={formData[name]}
          />
        ))}
        <Button type="submit">Register</Button>
      </form>
      <p className="mt-5 text-center">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </Card>
  );
};

export default Register;
