
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SecurityLogin.css";

function SecurityLogin() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    function handleLogin(e) {

        e.preventDefault();
        setError("");

        if (!email.trim() || !password.trim()) {
            setError("Please fill in all fields");
            return;
        }

        const emailPattern =
            /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

        if (!emailPattern.test(email)) {
            setError("Please enter a valid Gmail address");
            return;
        }

        if (
            email === "security@gmail.com" &&
            password === "Secure@Campus2026"
        ) {

            localStorage.setItem("role", "SECURITY");
            localStorage.setItem("securityEmail", email);

            navigate("/security/dashboard");

        } else {

            setError("Invalid security email or password");
            setPassword("");

        }
    }

    return (

        <div className="security-login-page">

            <div className="login-card">

                <div className="login-logo">
                    <div className="login-logo-icon">
                        D
                    </div>
                </div>

                <h1>Security Login</h1>

                <p className="login-subtitle">
                    Digital Visitor Pass Management System
                </p>

                <div className="login-security-icon">
                    🛡️
                </div>

                <h3>Welcome Back!</h3>

                <p className="login-description">
                    Please login to manage visitor passes
                    and campus security.
                </p>

                <form onSubmit={handleLogin}>

                    <div className="login-form-group">

                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder="Enter your security email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setError("");
                            }}
                            required
                        />

                    </div>

                    <div className="login-form-group">

                        <label>Password</label>

                        <div className="password-input-wrapper">

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setError("");
                                }}
                                required
                            />

                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>

                        </div>

                    </div>

                    {error && (
                        <p className="login-error">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="security-login-button"
                    >
                        Login to Dashboard →
                    </button>

                </form>

                <div className="login-footer">
                    <p>Authorized Security Personnel Only</p>
                    <span>© 2026 Digital Visitor Pass</span>
                    <span>Chitkara University</span>
                </div>

            </div>

        </div>

    );
}

export default SecurityLogin;
