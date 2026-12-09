
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes
} from "react-router-dom";

import Navbar from "../components/Navbar";

import Home from "../views/home/Home";
import Login from "../views/auth/Login";
import Signup from "../views/auth/Signup";

import CampusMap from "../views/map/CampusMap";

import Register from "../views/visitor/Register";
import TrackRequest from "../views/visitor/TrackRequest";
import VisitorPass from "../views/visitor/VisitorPass";

import SecurityLogin from "../views/security/SecurityLogin";
import Dashboard from "../views/security/Dashboard";
<<<<<<< HEAD
import SecurityLogin from "../views/security/SecurityLogin"
=======

// Protect the Security Dashboard
const ProtectedSecurityRoute = ({ children }) => {
  const role = localStorage.getItem("role");

  if (role !== "SECURITY") {
    return <Navigate to="/security/login" replace />;
  }

  return children;
};

// Campus Map Page
>>>>>>> deepti
const MapPage = () => (
  <div className="page-shell">
    <Navbar />
    <CampusMap height="calc(100vh - 68px)" />
  </div>
);

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Normal User Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/signin" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Visitor Pages */}
        <Route path="/apply" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/track" element={<TrackRequest />} />
        <Route path="/pass/:passCode" element={<VisitorPass />} />
<<<<<<< HEAD
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/staff" element={<Dashboard />} />
        <Route path="/security" element={<SecurityLogin/>} />
         <Route path="/security/dashboard" element={<Dashboard/>} />
=======

        {/* Security Login */}
        <Route
          path="/security/login"
          element={<SecurityLogin />}
        />

        {/* Protected Security Dashboard */}
        <Route
          path="/security/dashboard"
          element={
            <ProtectedSecurityRoute>
              <Dashboard />
            </ProtectedSecurityRoute>
          }
        />

        {/* Old URLs: Redirect to Security Login */}
        <Route
          path="/dashboard"
          element={<Navigate to="/security/login" replace />}
        />

        <Route
          path="/staff"
          element={<Navigate to="/security/login" replace />}
        />

        <Route
          path="/security"
          element={<Navigate to="/security/login" replace />}
        />

        {/* Campus Map */}
>>>>>>> deepti
        <Route path="/map" element={<MapPage />} />

        {/* Unknown URLs */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
