import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface PublicRouteProps {
  children: React.ReactNode;
}

export const PublicRoute: React.FC<PublicRouteProps> = ({ 
  children 
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  // Jika sudah login, redirect berdasarkan role
  if (isAuthenticated && user) {
    // Hanya teacher yang diizinkan
    if (user.role === 'teacher') {
      return <Navigate to="/grading-analysis" replace />;
    } else {
      // Jika role bukan teacher, logout dan tetap di halaman public
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.reload(); // Refresh untuk clear auth state
    }
  }

  return <>{children}</>;
};