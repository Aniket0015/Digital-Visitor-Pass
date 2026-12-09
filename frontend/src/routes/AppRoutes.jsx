
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Navbar from "../components/Navbar";
import Home from "../views/home/Home";
import Login from "../views/auth/Login";
import Signup from "../views/auth/Signup";
import CampusMap from "../views/map/CampusMap";
import Register from "../views/visitor/Register";
import TrackRequest from "../views/visitor/TrackRequest";
import VisitorPass from "../views/visitor/VisitorPass";
import Dashboard from "../views/security/Dashboard";
import SecurityLogin from "../views/security/SecurityLogin"
const MapPage = () => (
  <div className="page-shell">
    <CampusMap height="calc(100vh - 68px)" />
  </div>
);

const AppLayout = () => {
  return (
    <>
    

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/apply" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/track" element={<TrackRequest />} />
        <Route path="/pass/:passCode" element={<VisitorPass />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/staff" element={<Dashboard />} />
        <Route path="/security" element={<SecurityLogin/>} />
         <Route path="/security/dashboard" element={<Dashboard/>} />
        <Route path="/map" element={<MapPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signin" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/*" element={<AppLayout />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
