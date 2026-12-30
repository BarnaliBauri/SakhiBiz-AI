import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute, PublicRoute } from "./components/ProtectedRoute";

import MainLayout from "./layouts/MainLayout";

import Welcome from "./pages/Welcome";
import Signup from "./pages/Signup";
import Login from "./pages/Login";

import Dashboard from "./pages/Dashboard";
import BusinessProfile from "./pages/BusinessProfile";
import Transactions from "./pages/Transactions";
import Analytics from "./pages/Analytics";
import GrowthCoachPage from "./pages/GrowthCoachPage";
import Reports from "./pages/Reports";
import Schemes from "./pages/Schemes";
import Settings from "./pages/Settings";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        
        <Routes>
          {/* Public Pages */}
          <Route element={<PublicRoute />}>
            <Route path="/" element={<Welcome />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
          </Route>

          {/* Protected Application Pages */}
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<BusinessProfile />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/growth-coach" element={<GrowthCoachPage />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/schemes" element={<Schemes />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>

          {/* Invalid URLs */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
