import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import ErrorBoundary from './components/ErrorBoundary';
import Navigation from './components/Navigation';
import ProtectedRoute from './components/ProtectedRoute';
import SectionBoundary from './components/SectionBoundary';
import ThemeToggle from './components/ThemeToggle';
import AddProduct from './pages/AddProduct';
import DesignSystem from './pages/DesignSystem';
import Login from './pages/Login';
import ProductList from './pages/ProductList';
import Register from './pages/Register';
import UserList from './pages/UserList';
import { useAuthStore } from './stores/authStore';

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const syncFromStorage = useAuthStore((state) => state.syncFromStorage);

  React.useEffect(() => {
    window.addEventListener('storage', syncFromStorage);
    return () => window.removeEventListener('storage', syncFromStorage);
  }, [syncFromStorage]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div className="mx-auto min-h-screen max-w-5xl px-4 py-6">
          {isAuthenticated ? (
            <SectionBoundary name="Navigation">
              <Navigation />
            </SectionBoundary>
          ) : (
            <div className="mb-6 flex justify-end">
              <ThemeToggle />
            </div>
          )}
          <main>
            <Routes>
              <Route
                element={
                  <SectionBoundary name="Login page">
                    <Login />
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
                  <SectionBoundary name="Design system">
                    <DesignSystem />
                  </SectionBoundary>
                }
                path="/design-system"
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
