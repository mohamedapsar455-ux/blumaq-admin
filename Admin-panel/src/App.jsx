
import { Navigate, Route, Routes } from 'react-router-dom';

import { AdminLayout } from './layouts/AdminLayout.jsx';

import {
  Dashboard,
  PendingPage,
} from './pages/FoundationPages.jsx';

import { routes } from './routes/catalog.js';

export default function App() {
  return (
    <Routes>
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

      <Route element={<AdminLayout />}>
        {routes.map((page) => (
          <Route
            key={page.path}
            path={page.path}
            element={
              page.path === '/admin'
                ? <Dashboard />
                : <PendingPage page={page} />
            }
          />
        ))}

        <Route
          path="*"
          element={
            <PendingPage
              page={{ title: 'Page not found' }}
              missing={true}
            />
          }
        />
      </Route>
    </Routes>
  );
}
