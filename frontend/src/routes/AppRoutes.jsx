import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Navbar from "../components/Navbar";
import { getSecuritySession } from "../services/securityApi";
import { useAuth } from "../controllers/AuthContext";

import Home from "../views/home/Home";
import Login from "../views/auth/Login";
import Signup from "../views/auth/Signup";

import CampusMap from "../views/map/CampusMap";

import Register from "../views/visitor/Register";
import TrackRequest from "../views/visitor/TrackRequest";
import VisitorPass from "../views/visitor/VisitorPass";

import SecurityLogin from "../views/security/SecurityLogin";
import Dashboard from "../views/security/Dashboard";

// Protect Normal User Routes (Apply, Track, Pass)
const ProtectedUserRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        Checking session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Verify active backend session for Security Dashboard
const ProtectedSecurityRoute = ({ children }) => {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;

    getSecuritySession()
      .then((sessionData) => {
        if (!isMounted) return;
        setStatus(sessionData ? "authenticated" : "unauthenticated");
      })
      .catch(() => {
        if (isMounted) setStatus("unauthenticated");
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        Verifying security session...
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/security/login" replace />;
  }

  return children;
};

// Campus Map Page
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
        <Route path="/" element={<Home />} />

        <Route
          path="/map"
          element={
            <ProtectedUserRoute>
              <MapPage />
            </ProtectedUserRoute>
          }
        />

        <Route path="/login" element={<Login />} />
        <Route path="/signin" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/apply"
          element={
            <ProtectedUserRoute>
              <Register />
            </ProtectedUserRoute>
          }
        />
        <Route
          path="/register"
          element={
            <ProtectedUserRoute>
              <Register />
            </ProtectedUserRoute>
          }
        />
        <Route
          path="/track"
          element={
            <ProtectedUserRoute>
              <TrackRequest />
            </ProtectedUserRoute>
          }
        />
        <Route
          path="/pass/:passCode"
          element={
            <ProtectedUserRoute>
              <VisitorPass />
            </ProtectedUserRoute>
          }
        />

        <Route path="/security/login" element={<SecurityLogin />} />

        <Route
          path="/security/dashboard"
          element={
            <ProtectedSecurityRoute>
              <Dashboard />
            </ProtectedSecurityRoute>
          }
        />

        <Route
          path="/dashboard"
          element={<Navigate to="/security/dashboard" replace />}
        />
        <Route
          path="/staff"
          element={<Navigate to="/security/dashboard" replace />}
        />
        <Route
          path="/security"
          element={<Navigate to="/security/dashboard" replace />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
