

import React from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Link
} from "react-router-dom";

// Visitor Components
import Register from "./views/visitor/Register";
import VisitorPass from "./views/visitor/VisitorPass";
import TrackRequest from "./views/visitor/TrackRequest";

// Security Components
import SecurityLogin from "./views/security/SecurityLogin";
import Dashboard from "./views/security/Dashboard";
import CampusMap from "./views/map/CampusMap";


// Protect Security Dashboard
function ProtectedSecurityRoute({ children }) {

    const role = localStorage.getItem("role");

    if (role !== "SECURITY") {
        return <Navigate to="/security/login" replace />;
    }

    return children;
}


function App() {


    return (
        <BrowserRouter>

            <nav>
                <Link to="/">Register</Link> {" | "}
                <Link to="/visitor-pass">Visitor Pass</Link> {" | "}
                <Link to="/track-request">Track Request</Link>{" | "}
                <Link to="/map">map</Link>
            </nav>

            <Routes>

                {/* Visitor Pages */}
                <Route path="/" element={<Register />} />
                <Route path="/map" element={<CampusMap/>}></Route>
                <Route
                    path="/visitor-pass"
                    element={<VisitorPass />}
                />

                <Route
                    path="/track-request"
                    element={<TrackRequest />}
                />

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

                {/* Unknown Routes */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>
    );

}

export default App;
