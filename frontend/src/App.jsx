
import React from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

// Security Components
import SecurityLogin from "./views/security/SecurityLogin";
import Dashboard from "./views/security/Dashboard";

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

            <Routes>

                {/* Security Login Page */}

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

                {/* Default Route */}

                <Route
                    path="/"
                    element={<Navigate to="/security/login" replace />}
                />

                {/* Unknown Routes */}

                <Route
                    path="*"
                    element={<Navigate to="/security/login" replace />}
                />

            </Routes>

        </BrowserRouter>

    );
}

export default App;
