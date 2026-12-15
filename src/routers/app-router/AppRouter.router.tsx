import { Account, Notifications } from "pages/Settings";
import type { ReactElement } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import {
  ProtectedLayout,
  PublicLayout,
  RoutePlaceholder,
} from "components/shared";
import {
  ApplicationAssistantPage,
  ApplicationTrackerPage,
  CandidateProfilePage,
  CvManagementPage,
  DashboardPage,
  ForgotPasswordPage,
  JobDiscoveryPage,
  JobOpportunityDetailsPage,
  JobOpportunitiesPage,
  JobPreferencesPage,
  LandingPage,
  LaTeXTemplatesPage,
  LoginPage,
  RegistrationPage,
  ResetPasswordPage,
  ResumeBuilderPage,
} from "pages";

export const AppRouter = (): ReactElement => (
  <BrowserRouter
    future={{
      v7_relativeSplatPath: true,
      v7_startTransition: true,
    }}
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
  </BrowserRouter>
);
