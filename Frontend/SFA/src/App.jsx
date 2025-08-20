import { Routes, Route } from "react-router-dom";
import RequireRole from "./assets/pages/RequireRole";

// Layouts
import PublicLayout from "./assets/layouts/PublicLayout";
import DashboardLayout from "./assets/layouts/DashboardLayout";
import LobbyAdminLayout from "./assets/layouts/LobbyAdminLayout";
import DivisionAdminLayout from "./assets/layouts/DivisionAdminLayout";
import ZoneAdminLayout from "./assets/layouts/ZoneAdminLayout";

// Pages
import Login from "./assets/pages/Login";
import Register from "./assets/pages/Register";
import About from "./assets/pages/About";
import Unauthorized from "./assets/pages/Unauthorized";

// Member dashboard pages
import Dashboard from "./assets/pages/MemberPages/Dashboard";
import HistoryPage from "./assets/pages/HistoryPage";
import PaymentPage from "./assets/pages/PaymentPage";
import SettingPage from "./assets/pages/SettingPage";
import MyApplication from "./assets/pages/MemberPages/MyApplication";
import FormDetails from "./assets/pages/MemberPages/FormDetails";

// Admin dashboard pages
import LobbyDashboard from "./assets/pages/AdminPages/LobbyAdmin/LobbyDashboard";
import DivisionDashboard from "./assets/pages/AdminPages/DivisionDashboard";
import ZoneDashboard from "./assets/pages/AdminPages/ZoneDashboard";

import SFASuccessPage from "./assets/pages/JoinSfaApplicationForm/SFASuccesPage";
import ForgotPasswordForm from "./assets/pages/ForgotPassword";

import AnnouncementsPage from "./assets/pages/AdminPages/LobbyAdmin/Announcement/page";
import ApplicationsPage from "./assets/pages/AdminPages/LobbyAdmin/applications/page";
import PendingApplicationsPage from "./assets/pages/AdminPages/LobbyAdmin/applications/pending/page";
import ApprovedApplicationsPage from "./assets/pages/AdminPages/LobbyAdmin/applications/approved/page";
import RejectedApplicationsPage from "./assets/pages/AdminPages/LobbyAdmin/applications/rejected/page";

import MembersPage from "./assets/pages/AdminPages/LobbyAdmin/Members/page";
import MemberRequestsPage from "./assets/pages/AdminPages/LobbyAdmin/Members/requests/page";
import AddMemberPage from "./assets/pages/AdminPages/LobbyAdmin/Members/add/page";

import VerificationsPage from "./assets/pages/AdminPages/LobbyAdmin/Verifications/page";
import ReportsPage from "./assets/pages/AdminPages/LobbyAdmin/Reports/page";
import StripePayment from "./assets/pages/Payment";
import Success from "./assets/pages/Success";
import Cancel from "./assets/pages/Cancel";
import TermsAndConditions from "./assets/pages/TermsAndConditions";
import { ProfileContent } from "./assets/pages/ProfilePage";

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<PublicLayout />}>
        <Route index element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="about" element={<About />} />
        <Route path="forgot-password" element={<ForgotPasswordForm />} />
        <Route path="unauthorized" element={<Unauthorized />} />
        {/* <Route path="registration/success" element={<SFASuccessPage />} /> */}
        <Route path="terms&conditions" element={<TermsAndConditions />} />

        {/* fix this registration page as it is no showing up  */}
      </Route>

      {/* Member Dashboard */}
      <Route element={<RequireRole allowedRoles={["Member"]} />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="payments" element={<PaymentPage />} />
          <Route path="stripe" element={<StripePayment />} />
          <Route path="settings" element={<SettingPage />} />
          <Route path="my-applications" element={<MyApplication />} />
          <Route path="form-details/:id" element={<FormDetails />} />
          <Route path="sfa/success/page" element={<SFASuccessPage />} />
          <Route path="myprofile" element={<ProfileContent />} />


          <Route path="success" element={<Success />} />
          <Route path="cancel" element={<Cancel />} />
        </Route>
      </Route>

      {/* Lobby Admin Dashboard */}
      <Route element={<RequireRole allowedRoles={["Lobby Admin"]} />}>
        <Route path="/lobby-admin" element={<LobbyAdminLayout />}>
          <Route path="dashboard" element={<LobbyDashboard />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="myprofile" element={<ProfileContent />} />

          <Route path="applications" element={<ApplicationsPage />} />
          <Route path="applications/:id" element={<FormDetails />} />
          <Route
            path="applications/pending"
            element={<PendingApplicationsPage />}
          />
          <Route
            path="applications/approved"
            element={<ApprovedApplicationsPage />}
          />
          <Route
            path="applications/rejected"
            element={<RejectedApplicationsPage />}
          />
          <Route path="members" element={<MembersPage />} />
          <Route path="members/requests" element={<MemberRequestsPage />} />
          <Route path="members/add" element={<AddMemberPage />} />
          <Route path="verifications" element={<VerificationsPage />} />
          <Route path="reports" element={<ReportsPage />} />

        </Route>
      </Route>

      {/* Division Admin Dashboard */}
      <Route element={<RequireRole allowedRoles={["division-admin"]} />}>
        <Route path="/division-admin" element={<DivisionAdminLayout />}>
          <Route path="dashboard" element={<DivisionDashboard />} />
        </Route>
      </Route>

      {/* Zone Admin Dashboard */}
      <Route element={<RequireRole allowedRoles={["zone-admin"]} />}>
        <Route path="/zone-admin" element={<ZoneAdminLayout />}>
          <Route path="dashboard" element={<ZoneDashboard />} />
        </Route>
      </Route>
    </Routes>
  );
}
