import { Routes, Route } from "react-router-dom";
import RequireRole from "./pages/RequireRole";

// Layouts
import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import LobbyAdminLayout from "./layouts/LobbyAdminLayout";
import DivisionAdminLayout from "./layouts/DivisionAdminLayout";
import ZoneAdminLayout from "./layouts/ZoneAdminLayout";

// Pages
import Login from "./pages/AuthPages/login";
import Register from "./pages/AuthPages/register";
import About from "./pages/LandingPages/About";
import Unauthorized from "./pages/Unauthorized";

// Collections routes
import CurrentCollection from "./pages/MemberPages/Collections/CurrentCollection";
import CollectionHistory from "./pages/MemberPages/Collections/CollectionHistory";
import MonthlyHistory from "./pages/MemberPages/Collections/MonthlyHistory";
import YearlyHistory from "./pages/MemberPages/Collections/YearlyHistory";
import BeneficiaryList from "./pages/MemberPages/Collections/BeneficiaryList";

// Member dashboard pages
import Dashboard from "./pages/MemberPages/Dashboard";
import HistoryPage from "./pages/MemberPages/HistoryPage";
import PaymentPage from "./pages/paymentPage";
import SettingPage from "./pages/SettingPage";
import MyApplication from "./pages/MemberPages/MyApplication";
import FormDetails from "./pages/MemberPages/FormDetails";
import BenefitsReceived from "./pages/MemberPages/BenefitsReceived";

// Admin dashboard pages
import LobbyDashboard from "./pages/AdminPages/LobbyAdmin/LobbyDashboard";
import DivisionDashboard from "./pages/AdminPages/DivisionAdmin/DivisionDashboard";
import ZoneDashboard from "./pages/AdminPages/ZoneAdmin/ZoneDashboard";

import SFASuccessPage from "./pages/JoinSfaApplicationForm/SFASuccesPage";
import ForgotPasswordForm from "./pages/AuthPages/ForgotPassword";

import AnnouncementsPage from "./pages/AdminPages/LobbyAdmin/Announcement/page";
import ApplicationsPage from "./pages/AdminPages/LobbyAdmin/applications/page";
import PendingApplicationsPage from "./pages/AdminPages/LobbyAdmin/applications/pending/page";
import ApprovedApplicationsPage from "./pages/AdminPages/LobbyAdmin/applications/approved/page";
import RejectedApplicationsPage from "./pages/AdminPages/LobbyAdmin/applications/rejected/page";

import MembersPage from "./pages/AdminPages/LobbyAdmin/Members/page";
import MemberRequestsPage from "./pages/AdminPages/LobbyAdmin/Members/requests/page";
import AddMemberPage from "./pages/AdminPages/LobbyAdmin/Members/add/page";

import VerificationsPage from "./pages/AdminPages/LobbyAdmin/Verifications/page";
import ReportsPage from "./pages/AdminPages/LobbyAdmin/Reports/page";
import StripePayment from "./pages/Payment";
import Success from "./pages/Success";
import Cancel from "./pages/Cancel";
import TermsAndConditions from "./pages/TermsAndConditions";
import { ProfileContent } from "./pages/ProfilePage";
import RegistrationSuccess from "./pages/AuthPages/RegistrationSuccess";
import MainFormLayout from "./pages/JoinSfaApplicationForm/MainFormLayout";
import SFAProtectedRoute from "./pages/SFAProtectedRoutes";
import LobbiesPage from "./pages/AdminPages/DivisionAdmin/Lobbies/page";
import LobbyMembersPage from "./pages/AdminPages/DivisionAdmin/Members/page";
import DivisionReportsPage from "./pages/AdminPages/DivisionAdmin/Reports/page";
import LobbyAdminStaffPage from "./pages/AdminPages/DivisionAdmin/ManageLobbyAdmin/page";
import DivisionAnnouncementsPage from "./pages/AdminPages/DivisionAdmin/Announcement/AnnouncementLayout";
import CollectionAdminDashboard from "./pages/AdminPages/CollectionAdmin/CollectionAdminDashboard";
import CollectionDashboardLayout from "./layouts/CollectionAdminLayout";
import ViewAnnouncementPage from "./pages/AdminPages/DivisionAdmin/Announcement/ViewAnnouncementPage";
import AllAnnouncements from "./pages/Announcements/AllAnnouncements";
import DivisionalApplicationsPage from "./pages/AdminPages/DivisionAdmin/applications/page";
import AssignCollectionCoordinator from "./pages/AdminPages/LobbyAdmin/AssignCollectionCoordinator/page";
import AssignCollectionCoordinatorToMember from "./pages/AdminPages/LobbyAdmin/AssignCollectionCoordinatorToMember/page";
import ViewCommonAnnouncementPage from "./pages/ViewCommonAnnouncementPage";
import MasterAdminLayout from "./layouts/MasterAdminLayout";
import MasterDashboard from "./pages/AdminPages/MasterAdmin/dashboard";
import ResetPasswordForm from "./pages/AuthPages/ResetPasswordForm";
import ManageCollection from "./pages/AdminPages/DivisionAdmin/ManageCollection/ManageCollection";
import ManageDesignations from "./pages/AdminPages/MasterAdmin/MasterDesignations";
import ManageZonesDivisionsHQs from "./pages/AdminPages/MasterAdmin/ManageZonesDivisions&Hqs";
import MemberRegistry from "./pages/AdminPages/MasterAdmin/MemberRegistry";
import LandingPage from "./pages/LandingPages/LandingPage";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/LandingPages/PrivacyPolicy";
import BetaNoticeModal from "./components/BetaNoticeModal";
import TransferRequestPage from "./pages/MemberPages/TransferRequest";
import ManageTransferRequests from "./pages/AdminPages/LobbyAdmin/ManageTransferRequests";
import TransferRequestHistory from "./pages/MemberPages/TransferRequestHistory";
import ResetPasswordPage from "./pages/AdminPages/LobbyAdmin/ResetPassword/page";
import FinancialAidRequestPage from "./pages/MemberPages/FinancialAidRequest/page";
import FinancialAidRequestHistory from "./pages/MemberPages/FinancialAidRequest/FinancialAidRequestHistory";
import FinancialAidRequestDetails from "./pages/MemberPages/FinancialAidRequest/FinancialAidRequestDetails";
import HQAdminFinancialRequests from "./pages/AdminPages/LobbyAdmin/FinancialRequests/page";
import ManageCommittee from "./pages/AdminPages/DivisionAdmin/FormCommittee/page";
import CommitteeFinancialRequests from "./pages/DecisionCommitteeMembers/FinancialRequests/page";
import RequestReview from "./pages/DecisionCommitteeMembers/FinancialRequests/RequestReview";
import CentralCommitteeFinancialRequests from "./pages/CentralCommitteeMembers/FinancialRequests/page";
import CentralCommitteeRequestReview from "./pages/CentralCommitteeMembers/FinancialRequests/RequestReview";
import CommitteeMembersLayout from "./layouts/CommitteeMembersLayout";
import CentralCommitteeMembersLayout from "./layouts/CentralCommmitteeMembersLayout";
import MemberWalletPage from "./pages/MemberPages/WalletPage";
import MyCoordinatorsPage from "./pages/MemberPages/CoordinatorsPage";
import AdminWalletDashboard from "./pages/AdminPages/LobbyAdmin/WalletManagement/AdminWalletDashboard";
import CoordinatorWalletPage from "./pages/AdminPages/CollectionAdmin/CoordinatorWalletPage";
import AssignedMembers from "./pages/AdminPages/CollectionAdmin/AssignedMembers";
import CollectionsPage from "./pages/AdminPages/CollectionAdmin/CollectionsPage";
import PaymentRecordsPage from "./pages/AdminPages/CollectionAdmin/PaymentRecordsPage";
import CollectionCyclePage from "./pages/AdminPages/DivisionAdmin/CollectionCycle/CollectionCyclePage";
import SisterDivisionsPage from "./pages/AdminPages/DivisionAdmin/SisterDivisions/SisterDivisionsPage";
import DivisionCollectionsPage from "./pages/AdminPages/DivisionAdmin/Collections/CollectionsPage";
import ActivityLog from "./pages/AdminPages/Common/ActivityLog";
import ImpersonationBanner from "./components/ImpersonationBanner";
import ImpersonationSession from "./pages/AdminPages/MasterAdmin/ImpersonationSession";

export default function App() {
  return (
    <>
      <ImpersonationBanner />
      <BetaNoticeModal />
      <Routes>
        {/* Public */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="about" element={<About />} />
          <Route path="forgot-password" element={<ForgotPasswordForm />} />
          <Route path="/reset-password" element={<ResetPasswordForm />} />
          <Route path="unauthorized" element={<Unauthorized />} />
          <Route path="success" element={<RegistrationSuccess />} />
          <Route path="terms&conditions" element={<TermsAndConditions />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-of-service" element={<TermsOfService />} />

          {/* fix this registration page as it is not showing up  */}
        </Route>

        {/* Member Dashboard */}
        <Route element={<RequireRole allowedRoles={["Member", "HQ Admin", "Division Admin", "Collection Admin", "Master Admin"]} />}>
          <Route path="/member" element={<DashboardLayout />}>
            <Route path="success" element={<Success />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="sfa/success/page" element={<SFASuccessPage />} />
            <Route path="sfa/form" element={<MainFormLayout />} />
            <Route path="my-applications" element={<MyApplication />} />
            <Route path="form-details/:id" element={<FormDetails />} />

            <Route element={<SFAProtectedRoute />}>
              {/* Collection Tabs */}
              <Route path="current-collection" element={<CurrentCollection />} />
              <Route path="collection-history" element={<CollectionHistory />} />
              <Route path="collection-history/monthly" element={<MonthlyHistory />} />
              <Route path="collection-history/yearly" element={<YearlyHistory />} />
              <Route path="beneficiary-list" element={<BeneficiaryList />} />
              
              <Route
                path="transfer-request"
                element={<TransferRequestPage />}
              />
              <Route
                path="transfer-history"
                element={<TransferRequestHistory />}
              />
              <Route path="all-announcements" element={<AllAnnouncements />} />
              <Route path="history" element={<HistoryPage />} />
              <Route path="payments" element={<PaymentPage />} />
              <Route path="my-benefits" element={<BenefitsReceived />} />
              <Route path="stripe" element={<StripePayment />} />
              <Route path="settings" element={<SettingPage />} />
              <Route path="myprofile" element={<ProfileContent />} />
              <Route
                path="financial-aid-request"
                element={<FinancialAidRequestPage />}
              />
              <Route
                path="financial-aid-request-history"
                element={<FinancialAidRequestHistory />}
              />
              <Route
                path="financial-aid-request/:id"
                element={<FinancialAidRequestDetails />}
              />
              <Route path="wallet" element={<MemberWalletPage />} />
              <Route path="my-coordinators" element={<MyCoordinatorsPage />} />
            </Route>
            <Route path="cancel" element={<Cancel />} />
          </Route>
        </Route>

        {/* Lobby Admin Dashboard */}
        <Route element={<RequireRole allowedRoles={["HQ Admin"]} />}>
          <Route path="/lobby-admin" element={<LobbyAdminLayout />}>
            <Route path="dashboard" element={<LobbyDashboard />} />
            <Route path="activity" element={<ActivityLog />} />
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
            <Route
              path="reset-member-password"
              element={<ResetPasswordPage />}
            />
            <Route
              path="manage-transfer-requests"
              element={<ManageTransferRequests />}
            />
            <Route path="members" element={<MembersPage />} />

            <Route path="members/requests" element={<MemberRequestsPage />} />
            <Route path="members/add" element={<AddMemberPage />} />
            <Route path="verifications" element={<VerificationsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route
              path="assign-collection-coordinator"
              element={<AssignCollectionCoordinator />}
            />
            <Route
              path="assign-member-to-collection-coordinator"
              element={<AssignCollectionCoordinatorToMember />}
            />
            <Route path="all-announcements" element={<AllAnnouncements />} />
            <Route
              path="financial-requests-forms"
              element={<HQAdminFinancialRequests />}
            />
            <Route
              path="wallet-management"
              element={<AdminWalletDashboard />}
            />
          </Route>
        </Route>

        {/* Announcements for authenticated users (members and admins) */}
        <Route
          element={
            <RequireRole
              allowedRoles={["Member", "HQ Admin", "Division Admin", "Collection Admin"]}
            />
          }
        >
          {/* common route */}
          <Route
            path="/announcements/:id"
            element={<ViewCommonAnnouncementPage />}
          />
        </Route>

        {/* Division Admin Dashboard */}
        <Route element={<RequireRole allowedRoles={["Division Admin"]} />}>
          <Route path="/division-admin" element={<DivisionAdminLayout />}>
            <Route path="dashboard" element={<DivisionDashboard />} />
            <Route path="activity" element={<ActivityLog />} />
            <Route path="lobbies" element={<LobbiesPage />} />
            <Route path="myprofile" element={<ProfileContent />} />
            <Route path="reports" element={<DivisionReportsPage />} />
            <Route path="manage-collections" element={<ManageCollection />} />
            <Route path="collections" element={<DivisionCollectionsPage />} />
            <Route path="collection-cycle" element={<CollectionCyclePage />} />
            <Route path="sister-divisions" element={<SisterDivisionsPage />} />
            <Route
              path="applications"
              element={<DivisionalApplicationsPage />}
            />
            <Route
              path="applications/application/:id"
              element={<FormDetails />}
            />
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

            <Route
              path="lobby/:hqId/members"
              element={<LobbyMembersPage />}
            />
            <Route
              path="manage/lobby-admin-staff"
              element={<LobbyAdminStaffPage />}
            />
            <Route
              path="announcements"
              element={<DivisionAnnouncementsPage />}
            />
            <Route
              path="/division-admin/announcements/:id"
              element={<ViewAnnouncementPage />}
            />
            <Route path="manage-committee" element={<ManageCommittee />} />
          </Route>
        </Route>

        {/* Zone Admin Dashboard */}
        <Route element={<RequireRole allowedRoles={["zone-admin"]} />}>
          <Route path="/zone-admin" element={<ZoneAdminLayout />}>
            <Route path="dashboard" element={<ZoneDashboard />} />
          </Route>
        </Route>

        {/* Collection Admin Dashboard */}
        <Route element={<RequireRole allowedRoles={["Collection Admin"]} />}>
          <Route
            path="/collection-admin"
            element={<CollectionDashboardLayout />}
          >
            <Route path="dashboard" element={<CollectionAdminDashboard />} />
            <Route path="activity" element={<ActivityLog />} />
            <Route path="coordinator-wallet" element={<CoordinatorWalletPage />} />
            <Route path="assigned-members" element={<AssignedMembers />} />
            <Route path="collections" element={<CollectionsPage />} />
            <Route path="payments" element={<PaymentRecordsPage />} />
            <Route path="all-announcements" element={<AllAnnouncements />} />
          </Route>
        </Route>

        {/* Master Admin Dashboard */}
        <Route element={<RequireRole allowedRoles={["Master Admin"]} />}>
          <Route path="/master-admin" element={<MasterAdminLayout />}>
            <Route path="dashboard" element={<MasterDashboard />} />
            <Route path="activity" element={<ActivityLog />} />
            <Route
              path="manage-zones-divisions-hqs"
              element={<ManageZonesDivisionsHQs />}
            />
            <Route
              path="manage-designations"
              element={<ManageDesignations />}
            />
            <Route
              path="impersonation-matrix"
              element={<ImpersonationSession />}
            />
            <Route
              path="member-registry"
              element={<MemberRegistry />}
            />
          </Route>
        </Route>
        {/* Committee Member Dashboard */}
        {/* Committee Member Dashboard */}
        <Route element={<RequireRole allowedRoles={["Committee Member"]} />}>
          <Route path="/committee" element={<CommitteeMembersLayout />}>
            <Route path="dashboard" element={<CommitteeFinancialRequests />} />
            <Route
              path="financial-request/:requestId/review"
              element={<RequestReview />}
            />
          </Route>
        </Route>
        {/* Central Committee Member Dashboard */}
        <Route
          element={<RequireRole allowedRoles={["Central Committee Member"]} />}
        >
          <Route
            path="/central-committee"
            element={<CentralCommitteeMembersLayout />}
          >
            <Route
              path="dashboard"
              element={<CentralCommitteeFinancialRequests />}
            />
            <Route
              path="financial-request/:requestId/review"
              element={<CentralCommitteeRequestReview />}
            />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
