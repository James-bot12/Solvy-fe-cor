import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const Index: React.FC = () => {
  const { isAuthenticated, loading, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) return;

    if (user?.type === 'student') {
      navigate('/student-dashboard', { replace: true });
    } else if (user?.type === 'teacher') {
      navigate('/teacher-dashboard', { replace: true });
    } else if (user?.type === 'admin') {
      navigate('/admin-dashboard', { replace: true });
    } else {
      navigate('/profile', { replace: true }); // fallback
    }
  }, [loading, isAuthenticated, user, navigate]);

  return null;
};

export default Index;
