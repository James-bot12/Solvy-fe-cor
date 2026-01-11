
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Welcome from './Welcome';
import { Navigate } from 'react-router-dom';

const Dashboard = () => {
  const { isAuthenticated, user } = useAuth();

  // 로그인하지 않은 사용자에게는 Welcome 화면 표시
  if (!isAuthenticated) {
    return <Welcome />;
  }

  // 로그인한 사용자는 사용자 타입에 따라 적절한 페이지로 리다이렉트
  if (user?.type === 'admin') {
    return <Navigate to="/admin-dashboard" replace />;
  } else if (user?.type === 'teacher') {
    return <Navigate to="/teacher-dashboard" replace />;
  } else if (user?.type === 'cs') {
    return <Navigate to="/cs-dashboard" replace />;
  } else {
    return <Navigate to="/student-dashboard" replace />;
  }
};

export default Dashboard;
