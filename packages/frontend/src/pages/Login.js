import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import { loginUser } from '../services/api';
import { useAuthStore } from '../stores/authStore';

const Login = () => {
  const syncFromStorage = useAuthStore((state) => state.syncFromStorage);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Username and password are required');
      return;
    }
    try {
      await loginUser(username, password);
      syncFromStorage();
      navigate('/products');
    } catch (err) {
      setError(err.error || 'An error occurred');
    }
  };

  return (
    <Card className="mx-auto max-w-md">
      <h2 className="mb-5 text-center">Login</h2>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        {error && <Alert>{error}</Alert>}
        <Input
          label="Username"
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          type="text"
          value={username}
        />
        <Input
          label="Password"
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
          value={password}
        />
        <Button type="submit">Login</Button>
      </form>
      <p className="mt-5 text-center">
        Don&apos;t have an account? <Link to="/register">Register</Link>
      </p>
    </Card>
  );
};

export default Login;
