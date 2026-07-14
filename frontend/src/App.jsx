import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import MarketingLayout from './layouts/MarketingLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AccountLayout from './layouts/AccountLayout';
import LoadingScreen from './components/ui/loading-screen';

const HomePage = lazy(() => import('./pages/marketing/HomePage'));
const AboutPage = lazy(() => import('./pages/marketing/AboutPage'));
const TechnologyPage = lazy(() => import('./pages/marketing/TechnologyPage'));
const HowItWorksPage = lazy(() => import('./pages/marketing/HowItWorksPage'));
const ProducePage = lazy(() => import('./pages/marketing/ProducePage'));
const ImpactPage = lazy(() => import('./pages/marketing/ImpactPage'));
const PartnersPage = lazy(() => import('./pages/marketing/PartnersPage'));
const ContactPage = lazy(() => import('./pages/marketing/ContactPage'));
const RequestProductPage = lazy(() => import('./pages/marketing/RequestProductPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const AcceptInvitationPage = lazy(() => import('./pages/auth/AcceptInvitationPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const PartnershipApplicationPage = lazy(() => import('./pages/marketing/PartnershipApplicationPage'));

const AccountOverviewPage = lazy(() => import('./pages/account/OverviewPage'));
const AccountRequestsPage = lazy(() => import('./pages/account/RequestsPage'));
const AccountRequestDetailPage = lazy(() => import('./pages/account/RequestDetailPage'));
const ProfilePage = lazy(() => import('./pages/account/ProfilePage'));
const NotificationsPage = lazy(() => import('./pages/account/NotificationsPage'));

const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const RequestsPage = lazy(() => import('./pages/dashboard/RequestsPage'));
const CustomersPage = lazy(() => import('./pages/dashboard/CustomersPage'));
const BatchesPage = lazy(() => import('./pages/dashboard/BatchesPage'));
const QualityControlPage = lazy(() => import('./pages/dashboard/QualityControlPage'));
const FarmersPage = lazy(() => import('./pages/dashboard/FarmersPage'));
const WasteCollectionsPage = lazy(() => import('./pages/dashboard/WasteCollectionsPage'));
const ImpactDashboardPage = lazy(() => import('./pages/dashboard/ImpactDashboardPage'));
const SystemSettingsPage = lazy(() => import('./pages/dashboard/SystemSettingsPage'));
const StaffProfilePage = lazy(() => import('./pages/dashboard/StaffProfilePage'));
const StaffNotificationsPage = lazy(() => import('./pages/dashboard/StaffNotificationsPage'));
const PartnershipsPage = lazy(() => import('./pages/dashboard/PartnershipsPage'));
const PartnershipDetailPage = lazy(() => import('./pages/dashboard/PartnershipDetailPage'));
const UsersPage = lazy(() => import('./pages/dashboard/UsersPage'));
const RolesPage = lazy(() => import('./pages/dashboard/RolesPage'));

const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const ForbiddenPage = lazy(() => import('./pages/ForbiddenPage'));

const STAFF_ROLES = ['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES', 'IMPACT_MANAGER'];

function StaffPage({ roles, children }) {
  return <ProtectedRoute allowedRoles={roles}>{children}</ProtectedRoute>;
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Client account routes are introduced in Phase 5. Until then, keep clients
    // out of the staff shell and return them to the public site.
    if (user.role === 'CLIENT' && location.pathname.startsWith('/dashboard')) {
      return <Navigate to="/" replace />;
    }
    return <Navigate to="/forbidden" replace />;
  }

  return children;
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (user) {
    return <Navigate to={user.role === 'CLIENT' ? '/' : '/dashboard'} replace />;
  }

  return children;
}

function App() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public pages — unified navbar */}
        <Route element={<MarketingLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/technology" element={<TechnologyPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/produce" element={<ProducePage />} />
          <Route path="/impact" element={<ImpactPage />} />
          <Route path="/partners" element={<PartnersPage />} />
          <Route path="/partners/apply" element={<PartnershipApplicationPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/request-product" element={<RequestProductPage />} />

          {/* Auth pages — redirect to dashboard/portal if already logged in */}
          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route path="/accept-invite/:token" element={<GuestRoute><AcceptInvitationPage /></GuestRoute>} />
          <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
        </Route>

        {/* Client portal — requires login */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['CLIENT']}>
              <AccountLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/account" element={<AccountOverviewPage />} />
          <Route path="/account/requests" element={<AccountRequestsPage />} />
          <Route path="/account/requests/:id" element={<AccountRequestDetailPage />} />
          <Route path="/account/profile" element={<ProfilePage />} />
          <Route path="/account/notifications" element={<NotificationsPage />} />
        </Route>
        <Route path="/portal" element={<Navigate to="/account" replace />} />
        <Route path="/portal/requests" element={<Navigate to="/account/requests" replace />} />

        {/* Admin dashboard — requires login, non-CLIENT roles */}
        <Route
          element={
            <ProtectedRoute allowedRoles={STAFF_ROLES}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/requests" element={<StaffPage roles={['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL', 'SALES']}><RequestsPage /></StaffPage>} />
          <Route path="/dashboard/customers" element={<StaffPage roles={['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'SALES']}><CustomersPage /></StaffPage>} />
          <Route path="/dashboard/batches" element={<StaffPage roles={['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL']}><BatchesPage /></StaffPage>} />
          <Route path="/dashboard/quality-control" element={<StaffPage roles={['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'QUALITY_CONTROL']}><QualityControlPage /></StaffPage>} />
          <Route path="/dashboard/farmers" element={<StaffPage roles={['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'IMPACT_MANAGER']}><FarmersPage /></StaffPage>} />
          <Route path="/dashboard/waste-collections" element={<StaffPage roles={['ADMIN', 'EXECUTIVE', 'OPERATIONS', 'IMPACT_MANAGER']}><WasteCollectionsPage /></StaffPage>} />
          <Route path="/dashboard/impact" element={<StaffPage roles={['ADMIN', 'EXECUTIVE', 'IMPACT_MANAGER']}><ImpactDashboardPage /></StaffPage>} />
          <Route path="/dashboard/partnerships" element={<StaffPage roles={['ADMIN', 'EXECUTIVE', 'SALES']}><PartnershipsPage /></StaffPage>} />
          <Route path="/dashboard/partnerships/:id" element={<StaffPage roles={['ADMIN', 'EXECUTIVE', 'SALES']}><PartnershipDetailPage /></StaffPage>} />
          <Route path="/dashboard/profile" element={<StaffProfilePage />} />
          <Route path="/dashboard/notifications" element={<StaffNotificationsPage />} />
          <Route path="/dashboard/settings" element={<SystemSettingsPage />} />
          <Route path="/dashboard/users" element={<StaffPage roles={['ADMIN']}><UsersPage /></StaffPage>} />
          <Route path="/dashboard/roles" element={<StaffPage roles={['ADMIN']}><RolesPage /></StaffPage>} />
        </Route>

        <Route path="/forbidden" element={<ProtectedRoute><ForbiddenPage /></ProtectedRoute>} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default App;
