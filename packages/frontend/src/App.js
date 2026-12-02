import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import ErrorBoundary from './components/ErrorBoundary';
import Navigation from './components/Navigation';
import ProtectedRoute from './components/ProtectedRoute';
import SectionBoundary from './components/SectionBoundary';
import AddProduct from './pages/AddProduct';
import Login from './pages/Login';
import ProductList from './pages/ProductList';
import Register from './pages/Register';
import UserList from './pages/UserList';

function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(!!localStorage.getItem('token'));

  React.useEffect(() => {
    const handleStorageChange = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const theme = {
    primary: '#333',
    secondary: Math.random() > 0.5 ? '#f5f5f5' : '#f6f6f6'
  };

  const refreshAuth = React.useCallback(() => {
    setIsAuthenticated(!!localStorage.getItem('token'));
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div
          style={{
            backgroundColor: theme.secondary,
            padding: '20px'
          }}
        >
          {isAuthenticated && (
            <SectionBoundary name="Navigation">
              <Navigation onLogout={refreshAuth} />
            </SectionBoundary>
          )}
          <main>
            <Routes>
              <Route
                element={
                  <SectionBoundary name="Login page">
                    <Login onLogin={refreshAuth} />
                  </SectionBoundary>
                }
                path="/login"
              />
              <Route
                element={
                  <SectionBoundary name="Register page">
                    <Register />
                  </SectionBoundary>
                }
                path="/register"
              />
              <Route
                element={
                  <ProtectedRoute>
                    <SectionBoundary name="User list">
                      <UserList />
                    </SectionBoundary>
                  </ProtectedRoute>
                }
                path="/users"
              />
              <Route
                element={
                  <ProtectedRoute>
                    <SectionBoundary name="Product list">
                      <ProductList />
                    </SectionBoundary>
                  </ProtectedRoute>
                }
                path="/products"
              />
              <Route
                element={
                  <ProtectedRoute>
                    <SectionBoundary name="Add product page">
                      <AddProduct />
                    </SectionBoundary>
                  </ProtectedRoute>
                }
                path="/add-product"
              />
              <Route
                element={isAuthenticated ? <Navigate replace to="/products" /> : <Navigate replace to="/login" />}
                path="/"
              />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
