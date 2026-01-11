import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'teacher' | 'student' | 'admin' | 'cs';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole = 'teacher' // Default hanya untuk teacher
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/welcome" replace />;
  }

  // Hanya teacher yang diizinkan mengakses semua protected routes
  if (user?.role !== 'teacher') {
    // Jika bukan teacher, logout dan redirect ke welcome
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/welcome" replace />;
  }

  // Validasi role jika diperlukan
  if (requiredRole && user?.role !== requiredRole) {
    // Redirect ke halaman sesuai role teacher
    return <Navigate to="/grading-analysis" replace />;
  }

  return <>{children}</>;
};