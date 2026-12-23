import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, ROLE_HOME_PATH, useAuth } from './context/AuthContext';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { SchedulePage } from './pages/SchedulePage';

// Learner pages
import { LearnerHomePage } from './pages/learner/LearnerHomePage';
import { MockTestPage } from './pages/learner/MockTestPage';
import { LearnerBillsPage } from './pages/learner/LearnerBillsPage';

// Office pages (also accessible by Owner)
import { EnquiriesPage } from './pages/office/EnquiriesPage';
import { EnrollPage } from './pages/office/EnrollPage';
import { LearnersPage } from './pages/office/LearnersPage';
import { LicencesPage } from './pages/office/LicencesPage';
import { VehiclesPage } from './pages/office/VehiclesPage';
import { FeesPage } from './pages/office/FeesPage';

// Instructor pages
import { InstructorHomePage } from './pages/instructor/InstructorHomePage';
import { SkillDialsPage } from './pages/instructor/SkillDialsPage';

// Parent (View Only) pages
import { ParentDashboardPage } from './pages/parent/ParentDashboardPage';

// Owner pages
import { OwnerOverviewPage } from './pages/owner/OwnerOverviewPage';
import { OwnerReportsPage } from './pages/owner/OwnerReportsPage';
import { OwnerSettingsPage } from './pages/owner/OwnerSettingsPage';

function RootRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME_PATH[user?.role] || '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<RootRedirect />} />

          {/* Learner protected routes */}
          <Route
            path="/learner"
            element={
              <ProtectedRoute allowedRoles={['learner']}>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<LearnerHomePage />} />
            <Route path="schedule" element={<SchedulePage learnerMode />} />
            <Route path="mock-test" element={<MockTestPage />} />
            <Route path="bills" element={<LearnerBillsPage />} />
          </Route>

          {/* Office & Owner shared office routes */}
          <Route
            path="/office"
            element={
              <ProtectedRoute allowedRoles={['office', 'owner']}>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/office/schedule" replace />} />
            <Route path="schedule" element={<SchedulePage />} />
            <Route path="enquiries" element={<EnquiriesPage />} />
            <Route path="enroll" element={<EnrollPage />} />
            <Route path="learners" element={<LearnersPage />} />
            <Route path="licences" element={<LicencesPage />} />
            <Route path="vehicles" element={<VehiclesPage />} />
            <Route path="fees" element={<FeesPage />} />
          </Route>

          {/* Instructor protected routes */}
          <Route
            path="/instructor"
            element={
              <ProtectedRoute allowedRoles={['instructor']}>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<InstructorHomePage />} />
            <Route path="notes" element={<SkillDialsPage />} />
            <Route path="schedule" element={<SchedulePage />} />
          </Route>

          {/* Parent view-only protected routes */}
          <Route
            path="/parent"
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<ParentDashboardPage />} />
            <Route path="payments" element={<LearnerBillsPage readOnly />} />
          </Route>

          {/* Owner protected routes */}
          <Route
            path="/owner"
            element={
              <ProtectedRoute allowedRoles={['owner']}>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<OwnerOverviewPage />} />
            <Route path="reports" element={<OwnerReportsPage />} />
            <Route path="settings" element={<OwnerSettingsPage />} />
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
