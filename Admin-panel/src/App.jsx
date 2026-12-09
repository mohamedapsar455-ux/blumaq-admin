
import { Navigate, Route, Routes } from 'react-router-dom';

import { AdminLayout } from './layouts/AdminLayout.jsx';
import { AuthProvider, ProtectedRoute } from './auth/AuthContext.jsx';
import { AdminLogin } from './pages/AdminLogin.jsx';
import { CategoryManagementPage } from './pages/CategoryManagementPage.jsx';
import { MediaManagementPage } from './pages/MediaManagementPage.jsx';
import { ProductManagementPage, ProductFormPage, ProductDetailsPage } from './pages/ProductManagementPage.jsx';
import { RateManagementPage } from './pages/RateManagementPage.jsx';
import { CommerceManagementPage } from './pages/CommerceManagementPage.jsx';
import { ContentManagementPage } from './pages/ContentManagementPage.jsx';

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
                : page.path === '/admin/media'
                  ? <MediaManagementPage />
                : page.path === '/admin/product/list/in_house'
                  ? <ProductManagementPage />
                : page.path === '/admin/product/add-new' || page.path === '/admin/product/edit/:id'
                  ? <ProductFormPage />
                : page.path === '/admin/product/detail/:id'
                  ? <ProductDetailsPage />
                : page.path === '/admin/rates'
                  ? <RateManagementPage />
                : page.path === '/admin/customer/list' || page.path === '/admin/orders/list/all'
                  ? <CommerceManagementPage />
                : page.path === '/admin/banner/list' || page.path === '/admin/business-settings/announcement'
                  ? <ContentManagementPage />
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
