import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedAdminRoute } from './components/ProtectedAdminRoute';
import { AuthProvider } from './contexts/AuthContext';
import { ContactsProvider } from './contexts/ContactsContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ToastProvider } from './contexts/ToastContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminResetPasswordPage } from './pages/AdminResetPasswordPage';
import { HomePage } from './pages/HomePage';

export function App() {
  return (
    <LanguageProvider>
      <ToastProvider>
        <ContactsProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                  path="/admin/reset-password"
                  element={<AdminResetPasswordPage />}
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedAdminRoute>
                      <AdminDashboardPage />
                    </ProtectedAdminRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ContactsProvider>
      </ToastProvider>
    </LanguageProvider>
  );
}

export default App;
