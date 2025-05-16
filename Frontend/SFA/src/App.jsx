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
import { MyApplication } from "./assets/pages/MemberPages/MyApplication";

// Admin dashboard pages
import LobbyDashboard from "./assets/pages/AdminPages/LobbyDashboard";
import DivisionDashboard from "./assets/pages/AdminPages/DivisionDashboard";
import ZoneDashboard from "./assets/pages/AdminPages/ZoneDashboard";

import SFASuccessPage from "./assets/pages/JoinSfaApplicationForm/SFASuccesPage";
import ForgotPasswordForm from "./assets/pages/ForgotPassword";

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
        <Route path="/sfa/success/page" element={<SFASuccessPage />} />
      </Route>

      {/* Member Dashboard */}
      <Route element={<RequireRole allowedRoles={["Member"]} />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="payments" element={<PaymentPage />} />
          <Route path="settings" element={<SettingPage />} />
          <Route path="my-applications" element={<MyApplication />} />
        </Route>
      </Route>

      {/* Lobby Admin Dashboard */}
      <Route element={<RequireRole allowedRoles={["Lobby Admin"]} />}>
        <Route path="/lobby-admin" element={<LobbyAdminLayout />}>
          <Route path="dashboard" element={<LobbyDashboard />} />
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
