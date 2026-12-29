import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';

// Lazy-loaded feature modules for fast initial load & clean bundle splitting
const LoginPage = lazy(() => import('./features/auth/LoginPage'));
const RegisterPage = lazy(() => import('./features/auth/RegisterPage'));
const ProfilePage = lazy(() => import('./features/auth/ProfilePage'));
const LostFoundFeedPage = lazy(() => import('./features/lost-found/LostFoundFeedPage'));
const LostFoundFormPage = lazy(() => import('./features/lost-found/LostFoundFormPage'));
const LostFoundDetailPage = lazy(() => import('./features/lost-found/LostFoundDetailPage'));
const ClaimsDashboardPage = lazy(() => import('./features/claims/ClaimsDashboardPage'));
const AdoptionGalleryPage = lazy(() => import('./features/adoptions/AdoptionGalleryPage'));
const AdoptionDetailPage = lazy(() => import('./features/adoptions/AdoptionDetailPage'));
const MyAdoptionRequestsPage = lazy(() => import('./features/adoptions/MyAdoptionRequestsPage'));
const AdoptionManagePage = lazy(() => import('./features/adoptions/AdoptionManagePage'));
const MarketplaceBrowsePage = lazy(() => import('./features/marketplace/MarketplaceBrowsePage'));
const MarketplaceFormPage = lazy(() => import('./features/marketplace/MarketplaceFormPage'));
const MarketplaceDetailPage = lazy(() => import('./features/marketplace/MarketplaceDetailPage'));
const RescueHubPage = lazy(() => import('./features/rescues/RescueHubPage'));
const ReportRescuePage = lazy(() => import('./features/rescues/ReportRescuePage'));
const SheltersDashboardPage = lazy(() => import('./features/shelters/SheltersDashboardPage'));
const MedicalRecordsPage = lazy(() => import('./features/medical/MedicalRecordsPage'));
const AdminDashboardPage = lazy(() => import('./features/admin/AdminDashboardPage'));

function PageLoadingFallback() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-36 animate-pulse rounded-3xl bg-slate-200" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="h-60 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoadingFallback />}>
            <Routes>
              {/* Dedicated SaaS Admin Console Layout */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Lost & Found + AI Matching */}
                <Route path="/lost-found" element={<LostFoundFeedPage />} />
                <Route
                  path="/lost-found/new"
                  element={
                    <ProtectedRoute>
                      <LostFoundFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/lost-found/:id" element={<LostFoundDetailPage />} />
                <Route
                  path="/lost-found/:id/edit"
                  element={
                    <ProtectedRoute>
                      <LostFoundFormPage />
                    </ProtectedRoute>
                  }
                />

                {/* Ownership Claims */}
                <Route
                  path="/claims"
                  element={
                    <ProtectedRoute>
                      <ClaimsDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Animal Adoption */}
                <Route path="/adoptions" element={<AdoptionGalleryPage />} />
                <Route
                  path="/adoptions/my-requests"
                  element={
                    <ProtectedRoute>
                      <MyAdoptionRequestsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/adoptions/manage"
                  element={
                    <ProtectedRoute allowedRoles={['admin', 'shelter_staff']}>
                      <AdoptionManagePage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/adoptions/:id" element={<AdoptionDetailPage />} />

                {/* Pet Marketplace */}
                <Route path="/marketplace" element={<MarketplaceBrowsePage />} />
                <Route
                  path="/marketplace/new"
                  element={
                    <ProtectedRoute>
                      <MarketplaceFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/marketplace/:id" element={<MarketplaceDetailPage />} />
                <Route
                  path="/marketplace/:id/edit"
                  element={
                    <ProtectedRoute>
                      <MarketplaceFormPage />
                    </ProtectedRoute>
                  }
                />

                {/* Rescue Management */}
                <Route path="/rescues" element={<RescueHubPage />} />
                <Route
                  path="/rescues/new"
                  element={
                    <ProtectedRoute>
                      <ReportRescuePage />
                    </ProtectedRoute>
                  }
                />

                {/* Shelter Management & Medical Records */}
                <Route path="/shelters" element={<SheltersDashboardPage />} />
                <Route
                  path="/medical"
                  element={
                    <ProtectedRoute>
                      <MedicalRecordsPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
