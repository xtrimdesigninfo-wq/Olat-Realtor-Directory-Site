import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { PublicLayout, ScrollToTop } from './components/Layout';
import { Skeleton } from './components/ui/skeleton';
import { CompareProvider } from './context/CompareContext';
import { initAnalytics } from './lib/analytics';
import { ProtectedAdminRoute } from './pages/admin/AdminLayout';

const HomePage = lazy(() => import('./pages/HomePage'));
const PropertiesPage = lazy(() => import('./pages/PropertiesPage'));
const PropertyDetailPage = lazy(() => import('./pages/PropertyDetailPage'));
const SellPage = lazy(() => import('./pages/SellPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const PropertyManagementPage = lazy(() => import('./pages/PropertyManagementPage'));
const InvestmentAdvisoryPage = lazy(() => import('./pages/InvestmentAdvisoryPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const TestimonialsPage = lazy(() => import('./pages/TestimonialsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const BookConsultationPage = lazy(() => import('./pages/BookConsultationPage'));
const ThankYouPage = lazy(() => import('./pages/ThankYouPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminPropertiesPage = lazy(() => import('./pages/admin/AdminPropertiesPage'));
const AdminPropertyFormPage = lazy(() => import('./pages/admin/AdminPropertyFormPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminLeadsPage = lazy(() => import('./pages/admin/AdminLeadsPage'));
const AdminTestimonialsPage = lazy(() => import('./pages/admin/AdminTestimonialsPage'));
const AdminHomepagePage = lazy(() => import('./pages/admin/AdminHomepagePage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
});

function PageLoader() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="mt-6 h-80 w-full" />
    </div>
  );
}

export default function App() {
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <CompareProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Toaster position="top-center" richColors />
          <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Pages */}
            <Route
              path="/"
              element={
                <PublicLayout>
                  <HomePage />
                </PublicLayout>
              }
            />
            <Route
              path="/properties"
              element={
                <PublicLayout>
                  <PropertiesPage />
                </PublicLayout>
              }
            />
            <Route
              path="/properties/:slug"
              element={
                <PublicLayout>
                  <PropertyDetailPage />
                </PublicLayout>
              }
            />
            <Route
              path="/buy"
              element={
                <PublicLayout>
                  <PropertiesPage
                    presetType="sale"
                    heading="Verified Properties for Sale"
                    subtitle="Browse title-checked detached villas, terraces, and apartments for outright or structured purchase."
                    seoTitle="Properties for Sale in Lagos & Abuja | Olat Realtors"
                    seoDescription="Explore verified residential homes and investment properties for sale across Lekki, Ikoyi, Victoria Island, and Abuja."
                  />
                </PublicLayout>
              }
            />
            <Route
              path="/rent"
              element={
                <PublicLayout>
                  <PropertiesPage
                    presetType="rent"
                    heading="Verified Residential Rentals"
                    subtitle="Transparent annual rental packages showing rent, agency, legal, and caution fees upfront."
                    seoTitle="Houses & Apartments for Rent in Lagos & Abuja | Olat Realtors"
                    seoDescription="Find verified apartments and homes for rent in Ikoyi, Victoria Island, Lekki, and Ikeja GRA with zero hidden charges."
                  />
                </PublicLayout>
              }
            />
            <Route
              path="/commercial"
              element={
                <PublicLayout>
                  <PropertiesPage
                    presetCategory="commercial"
                    heading="Commercial & Corporate Spaces"
                    subtitle="Grade-A office floors, retail spaces, and commercial properties in key Nigerian business hubs."
                    seoTitle="Commercial Real Estate & Office Leases | Olat Realtors"
                    seoDescription="Lease or acquire verified Grade-A office floors and commercial assets in Victoria Island, Lagos, and Abuja."
                  />
                </PublicLayout>
              }
            />
            <Route
              path="/land"
              element={
                <PublicLayout>
                  <PropertiesPage
                    presetCategory="land"
                    heading="Titled Land & Development Plots"
                    subtitle="Chartable land parcels with verifiable Certificate of Occupancy, Governor's Consent, or Gazette."
                    seoTitle="Verified Land & Development Plots in Nigeria | Olat Realtors"
                    seoDescription="Invest in clean, chartable residential and commercial land across Lekki and Abuja with verified titles."
                  />
                </PublicLayout>
              }
            />
            <Route
              path="/sell"
              element={
                <PublicLayout>
                  <SellPage />
                </PublicLayout>
              }
            />
            <Route
              path="/services"
              element={
                <PublicLayout>
                  <ServicesPage />
                </PublicLayout>
              }
            />
            <Route
              path="/property-management"
              element={
                <PublicLayout>
                  <PropertyManagementPage />
                </PublicLayout>
              }
            />
            <Route
              path="/investment-advisory"
              element={
                <PublicLayout>
                  <InvestmentAdvisoryPage />
                </PublicLayout>
              }
            />
            <Route
              path="/about"
              element={
                <PublicLayout>
                  <AboutPage />
                </PublicLayout>
              }
            />
            <Route
              path="/testimonials"
              element={
                <PublicLayout>
                  <TestimonialsPage />
                </PublicLayout>
              }
            />
            <Route
              path="/contact"
              element={
                <PublicLayout>
                  <ContactPage />
                </PublicLayout>
              }
            />
            <Route
              path="/book-consultation"
              element={
                <PublicLayout>
                  <BookConsultationPage />
                </PublicLayout>
              }
            />
            <Route
              path="/thank-you"
              element={
                <PublicLayout>
                  <ThankYouPage />
                </PublicLayout>
              }
            />
            <Route
              path="/privacy-policy"
              element={
                <PublicLayout>
                  <PrivacyPolicyPage />
                </PublicLayout>
              }
            />
            <Route
              path="/terms"
              element={
                <PublicLayout>
                  <TermsPage />
                </PublicLayout>
              }
            />

            {/* Admin Portal */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  {(session) => <AdminDashboardPage session={session} />}
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/properties"
              element={
                <ProtectedAdminRoute>
                  {(session) => <AdminPropertiesPage session={session} />}
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/properties/new"
              element={
                <ProtectedAdminRoute>
                  {(session) => <AdminPropertyFormPage session={session} />}
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/properties/:id/edit"
              element={
                <ProtectedAdminRoute>
                  {(session) => <AdminPropertyFormPage session={session} />}
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <ProtectedAdminRoute>
                  {(session) => <AdminCategoriesPage session={session} />}
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/leads"
              element={
                <ProtectedAdminRoute>
                  {(session) => <AdminLeadsPage session={session} />}
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/testimonials"
              element={
                <ProtectedAdminRoute>
                  {(session) => <AdminTestimonialsPage session={session} />}
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/homepage"
              element={
                <ProtectedAdminRoute>
                  {(session) => <AdminHomepagePage session={session} />}
                </ProtectedAdminRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedAdminRoute>
                  {(session) => <AdminSettingsPage session={session} />}
                </ProtectedAdminRoute>
              }
            />

            {/* Catch-all Branded 404 */}
            <Route
              path="*"
              element={
                <PublicLayout>
                  <NotFoundPage />
                </PublicLayout>
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
      </CompareProvider>
    </QueryClientProvider>
  );
}
