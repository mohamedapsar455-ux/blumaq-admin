
import { Navigate, Route, Routes } from 'react-router-dom';

import { AdminLayout } from './layouts/AdminLayout.jsx';
import { AuthProvider, ProtectedRoute } from './auth/AuthContext.jsx';
import { AdminLogin } from './pages/AdminLogin.jsx';
import { CategoryManagementPage } from './pages/CategoryManagementPage.jsx';

import {
  Dashboard,
  PendingPage,
} from './pages/FoundationPages.jsx';

import { requiredPermission, routes } from './routes/catalog.js';

export default function App() {
  return <AuthProvider><Routes>
      <Route
        path="/"
        element={<Navigate to="/admin" replace />}
      />

      <Route
        path="/login"
        element={
          <Navigate to="/admin/auth/login" replace />
        }
      />

      <Route path="/admin/auth/login" element={<AdminLogin />} />

      <Route element={<AdminLayout />}>
        {routes.filter((page) => page.path !== '/admin/auth/login').map((page) => (
          <Route
            key={page.path}
            path={page.path}
            element={<ProtectedRoute permission={requiredPermission(page.path)}>{
              page.path === '/admin'
                ? <Dashboard />
                : page.path === '/admin/category/view'
                  ? <CategoryManagementPage />
                : <PendingPage page={page} />
            }</ProtectedRoute>}
          />
        ))}

        <Route
          path="*"
          element={<ProtectedRoute>{
            <PendingPage
              page={{ title: 'Page not found' }}
              missing={true}
            />
          }</ProtectedRoute>}
        />
      </Route>
  </Routes></AuthProvider>;
}
