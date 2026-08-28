import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Packages from "./pages/Packages";
import Menu from "./pages/Menu";
import Quotation from "./pages/Quotation";
import TrackQuotation from "./pages/TrackQuotation";
import BookingStatus from "./pages/BookingStatus";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import Inquiry from "./pages/Inquiry";

import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/AdminDashboard";
import AdminFinancialManagement from "./pages/AdminFinancialManagement";
import AdminQuotations from "./pages/AdminQuotations";
import AdminEventManagement from "./pages/AdminEventManagement";
import AdminCalendar from "./pages/AdminCalendar";
import AdminPricing from "./pages/AdminPricing";
import AdminDecorations from "./pages/AdminDecorations";
import AdminEmployees from "./pages/AdminEmployees";
import AdminPayroll from "./pages/AdminPayroll";
import AdminInventory from "./pages/AdminInventory";
import AdminPaymentTracking from "./pages/AdminPaymentTracking";
import AdminClients from "./pages/AdminClients";
import AdminReports from "./pages/AdminReports";
import AdminInquiryManagement from "./pages/AdminInquiryManagement";
import AdminPackages from "./pages/AdminPackages";

function ProtectedAdminRoute({ children }) {
  let adminUser = null;

  try {
    adminUser = JSON.parse(localStorage.getItem("adminUser") || "null");
  } catch {
    adminUser = null;
  }

  const isAdminLoggedIn = localStorage.getItem("adminAuth") === "true";

  if (!adminUser || adminUser.role !== "admin" || !isAdminLoggedIn) {
    return <Navigate to="/admin-login" replace />;
  }

  return children;
}

function AdminLoginRoute() {
  let adminUser = null;

  try {
    adminUser = JSON.parse(localStorage.getItem("adminUser") || "null");
  } catch {
    adminUser = null;
  }

  const isAdminLoggedIn = localStorage.getItem("adminAuth") === "true";

  if (adminUser?.role === "admin" && isAdminLoggedIn) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Login />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/inquiry" element={<Inquiry />} />
        <Route path="/quotation" element={<Quotation mode="public" />} />
        <Route path="/track-quotation" element={<TrackQuotation />} />
        <Route path="/booking-status" element={<BookingStatus />} />
        <Route path="/login" element={<Navigate to="/admin-login" replace />} />
        <Route path="/admin-login" element={<AdminLoginRoute />} />
        <Route path="/client-login" element={<Navigate to="/" replace />} />
        <Route path="/register" element={<Navigate to="/" replace />} />
        <Route path="/client-register" element={<Navigate to="/" replace />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/client" element={<Navigate to="/" replace />} />
        <Route path="/client/dashboard" element={<Navigate to="/" replace />} />
        <Route path="/client/quotation" element={<Navigate to="/quotation" replace />} />
        <Route path="/client/quotations" element={<Navigate to="/track-quotation" replace />} />
        <Route path="/client/bookings" element={<Navigate to="/track-quotation" replace />} />
        <Route path="/client/calendar" element={<Navigate to="/track-quotation" replace />} />
        <Route path="/client/inquiries" element={<Navigate to="/inquiry" replace />} />

        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="inquiries" element={<AdminInquiryManagement />} />
          <Route
            path="financial-management"
            element={<AdminFinancialManagement />}
          />
          <Route path="quotations" element={<AdminQuotations />} />
          <Route path="event-management" element={<AdminEventManagement />} />
          <Route path="calendar" element={<AdminCalendar />} />
          <Route path="packages" element={<AdminPackages />} />
          <Route path="pricing" element={<AdminPricing />} />
          <Route path="decorations" element={<AdminDecorations />} />
          <Route path="employees" element={<AdminEmployees />} />
          <Route path="payroll" element={<AdminPayroll />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="payment-tracking" element={<AdminPaymentTracking />} />
          <Route path="clients" element={<AdminClients />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
