import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { Toaster } from '@/components/ui/toaster';
import { useAuth } from './contexts/AuthContext';


import Welcome from './pages/Welcome';
import AutoGrading from './pages/AutoGrading';
import GradingResults from './pages/GradingResults';
import AnalysisReport from './pages/AnalysisReport';
import DataBank from './pages/DataBank';
import UserProfile from './pages/UserProfile';
import GradingResultDetail from './pages/GradingResultDetail';

import StudentManagement from './pages/StudentManagement';
import CreateAssignment from './pages/CreateAssignment';
import CreateAssignmentNew from './pages/CreateAssignmentNew';
import CreateAssignmentFlow from './pages/CreateAssignmentFlow';
import UpdateAssignmentFlow from './pages/UpdateAssignmentFlow';
import AutoGradingFlow from './pages/AutoGradingFlow';
import StudentRoster from './pages/StudentRoster';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import CSDashboard from './pages/CSDashboard';
import StudentAssignments from './pages/StudentAssignments';
import WrongAnswers from './pages/WrongAnswers';
import LearningProgress from './pages/LearningProgress';
import AssignmentManagement from './pages/AssignmentManagement';
import GradingAnalysis from './pages/GradingAnalysis';
import RecommendedData from './pages/RecommendedData';
import QuestionTemplates from './pages/QuestionTemplates';
import AssignmentSolve from './pages/AssignmentSolve';
import QuestionSolve from './pages/QuestionSolve';
import SimilarQuestions from './pages/SimilarQuestions';
import NotFound from './pages/NotFound';
import PricingPlans from './pages/PricingPlans';
import UserGuide from './pages/UserGuide';
import SignUp from './pages/SignUp';
import WebVitalsReporter from './services/WebVitalsReporter';
import LocalStorageManagement from './pages/LocalStorageManagement';
import { PublicRoute } from './components/PublicRoute';

function HomeRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      navigate('/welcome', { replace: true });
      return;
    }

    if (user) {
      // Hanya teacher yang diizinkan
      if (user.role === 'teacher') {
        navigate('/grading-analysis', { replace: true });
      } else {
        // Jika role bukan teacher, logout dan redirect ke welcome
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/welcome', { replace: true });
      }
    }
  }, [isLoading, isAuthenticated, user, navigate]);

  return null;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <WebVitalsReporter />
        <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Public Routes - bisa diakses tanpa login */}
            <Route path="/local-storage" element={<LocalStorageManagement />} />
            <Route path="/" element={<HomeRoute />} />
            <Route path="/welcome" element={
              <PublicRoute>
                <Welcome />
              </PublicRoute>
            } />
            <Route path='/sign-up' element={
              <PublicRoute>
                <SignUp />
              </PublicRoute>
            } />
            <Route path='/pricing-plans' element={
              <PublicRoute>
                <Layout>
                  <PricingPlans />
                </Layout>
              </PublicRoute>
            } />
            <Route path='/user-guide' element={
              <PublicRoute>
                <Layout>
                  <UserGuide />
                </Layout>
              </PublicRoute>
            } />

            {/* Protected Routes - hanya untuk teacher yang sudah login */}
            <Route
              path="/auto-grading"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <AutoGrading />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/grading-results"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <GradingResults />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/analysis-report"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <AnalysisReport />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/data-bank"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <DataBank />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/recommended-data"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <RecommendedData />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/question-templates"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <QuestionTemplates />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <UserProfile />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/create-assignment"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <CreateAssignment />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-assignment-new"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <CreateAssignmentNew />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignment/create"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <CreateAssignmentFlow />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignment/update/:id"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <UpdateAssignmentFlow />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignment/grading"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <AutoGradingFlow />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student-roster"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <StudentRoster />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student-management"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <StudentManagement />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student-assignments"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <StudentAssignments />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/wrong-answers"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <WrongAnswers />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/learning-progress"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <LearningProgress />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignment-management"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <AssignmentManagement />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/grading-analysis"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <GradingAnalysis />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/grading/result/:id"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <GradingResultDetail />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/assignment-solve/:assignmentId"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <AssignmentSolve />
                </ProtectedRoute>
              }
            />
            <Route
              path="/question-solve/:questionId"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <QuestionSolve />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/similar-questions/:originalQuestionId"
              element={
                <ProtectedRoute requiredRole="teacher">
                  <Layout>
                    <SimilarQuestions />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Halaman untuk role lain (jika ada) */}
            <Route
              path="/student-dashboard"
              element={
                <ProtectedRoute requiredRole="student">
                  <Layout>
                    <StudentDashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/cs-dashboard"
              element={
                <ProtectedRoute requiredRole="cs">
                  <Layout>
                    <CSDashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />


            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;