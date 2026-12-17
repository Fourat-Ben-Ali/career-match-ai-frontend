import { LoadingState } from "components/shared/loading-state/LoadingState";
import type { ReactElement } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ProtectedLayout } from "components/shared/layouts/protected-layout/ProtectedLayout.component";
import { PublicLayout } from "components/shared/layouts/public-layout/PublicLayout.component";
import { RoutePlaceholder } from "components/shared/route-placeholder/RoutePlaceholder.component";
import { lazy, Suspense } from "react";
const Account = lazy(() =>
  import("pages/Settings").then(m => ({ default: m.Account })),
);
const Notifications = lazy(() =>
  import("pages/Settings").then(m => ({ default: m.Notifications })),
);
const ApplicationAssistantPage = lazy(
  () => import("pages/application-assistant/ApplicationAssistant.page"),
);
const ApplicationTrackerPage = lazy(
  () => import("pages/application-tracker/ApplicationTracker.page"),
);
const CandidateProfilePage = lazy(
  () => import("pages/candidate-profile/CandidateProfile.page"),
);
const CvManagementPage = lazy(
  () => import("pages/cv-management/CvManagement.page"),
);
const DashboardPage = lazy(() => import("pages/dashboard/Dashboard.page"));
const ForgotPasswordPage = lazy(
  () => import("pages/forgot-password/ForgotPassword.page"),
);
const JobDiscoveryPage = lazy(
  () => import("pages/job-discovery/JobDiscovery.page"),
);
const JobOpportunityDetailsPage = lazy(
  () => import("pages/job-opportunities/JobOpportunityDetails.page"),
);
const JobOpportunitiesPage = lazy(
  () => import("pages/job-opportunities/JobOpportunities.page"),
);
const JobPreferencesPage = lazy(
  () => import("pages/job-preferences/JobPreferences.page"),
);
const LandingPage = lazy(() => import("pages/landing-page/LandingPage.page"));
const LaTeXTemplatesPage = lazy(
  () => import("pages/latex-templates/LaTeXTemplates.page"),
);
const LoginPage = lazy(() => import("pages/login/Login.page"));
const RegistrationPage = lazy(
  () => import("pages/registration/Registration.page"),
);
const ResetPasswordPage = lazy(
  () => import("pages/reset-password/ResetPassword.page"),
);
const ResumeBuilderPage = lazy(
  () => import("pages/resume-builder/ResumeBuilder.page"),
);

export const AppRouter = (): ReactElement => (
  <BrowserRouter
    future={{
      v7_relativeSplatPath: true,
      v7_startTransition: true,
    }}
  >
    <Suspense
      fallback={<LoadingState size="screen" label="Loading CareerMatch" />}
    >
      <Routes>
        <Route element={<PublicLayout />}>
          <Route element={<LandingPage />} index />
          <Route element={<RegistrationPage />} path="register" />
          <Route element={<LoginPage />} path="login" />
          <Route element={<ForgotPasswordPage />} path="forgot-password" />
          <Route element={<ResetPasswordPage />} path="reset-password" />
        </Route>
        <Route element={<ProtectedLayout />} path="/app">
          <Route element={<Account />} path="account" />
          <Route element={<Notifications />} path="notifications" />
          <Route element={<DashboardPage />} index />
          <Route element={<CandidateProfilePage />} path="profile" />
          <Route element={<CvManagementPage />} path="cv" />
          <Route element={<JobPreferencesPage />} path="preferences" />
          <Route element={<LaTeXTemplatesPage />} path="templates" />
          <Route element={<JobDiscoveryPage />} path="discovery" />
          <Route element={<JobOpportunitiesPage />} path="opportunities" />
          <Route element={<ResumeBuilderPage />} path="resume-builder" />
          <Route
            element={<ApplicationAssistantPage />}
            path="apply/:opportunityId"
          />
          <Route
            element={<JobOpportunityDetailsPage />}
            path="opportunities/:opportunityId"
          />
          <Route element={<ApplicationTrackerPage />} path="applications" />
          <Route
            element={
              <RoutePlaceholder
                featureName="Candidate workspace"
                featureNumber={6}
              />
            }
            path="*"
          />
        </Route>
        <Route
          element={
            <RoutePlaceholder featureName="Page not found" featureNumber={0} />
          }
          path="*"
        />
      </Routes>
    </Suspense>
  </BrowserRouter>
);
