import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import OwnerDashboard from "./pages/OwnerDashboard";
import CreateListing from "./pages/CreateListing";
import TenantProfile from "./pages/TenantProfile";
import BrowseListings from "./pages/BrowseListings";
import InterestRequests from "./pages/InterestRequests";
import Chat from "./pages/Chat";
import AdminPanel from "./pages/AdminPanel";
import { useAuth } from "./context/AuthContext";

function homeRouteFor(role) {
  if (role === "owner") return "/owner";
  if (role === "tenant") return "/tenant/browse";
  if (role === "admin") return "/admin";
  return "/login";
}

function Home() {
  const { user } = useAuth();
  return <Navigate to={homeRouteFor(user?.role)} replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/owner"
          element={
            <ProtectedRoute allowedRoles={["owner"]}>
              <OwnerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/create"
          element={
            <ProtectedRoute allowedRoles={["owner"]}>
              <CreateListing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/interests"
          element={
            <ProtectedRoute allowedRoles={["owner"]}>
              <InterestRequests />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tenant/profile"
          element={
            <ProtectedRoute allowedRoles={["tenant"]}>
              <TenantProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/browse"
          element={
            <ProtectedRoute allowedRoles={["tenant"]}>
              <BrowseListings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/interests"
          element={
            <ProtectedRoute allowedRoles={["tenant"]}>
              <InterestRequests />
            </ProtectedRoute>
          }
        />

        <Route
          path="/chat/:interestRequestId"
          element={
            <ProtectedRoute allowedRoles={["owner", "tenant"]}>
              <Chat />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminPanel />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
