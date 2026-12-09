
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SecurityLogin.css";
import { securityLogin } from "../../services/securityApi";

function SecurityLogin() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin(e) {
        e.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please enter email and password.");
            return;
        }

        try {
            setLoading(true);

            const data = await securityLogin(email.trim(), password);

            localStorage.setItem("role", "SECURITY");
            localStorage.setItem("securityEmail", email.trim());

            if (data && data.token) {
                localStorage.setItem("token", data.token);
            }

            navigate("/security/dashboard");
        } catch (err) {
            setError(
                err.message || "Invalid email or password."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="security-login-page">
            <div className="login-card">

                <div className="login-logo">
                    <div className="login-logo-icon">
                        🛡️
                    </div>
                </div>

                <h1>Chitkara University</h1>

                <p className="login-subtitle">
                    Digital Visitor Pass System
                </p>

                <div className="login-security-icon">
                    🛡️
                </div>

                <h3>Security Admin Login</h3>

                <p className="login-description">
                    Sign in to access the Security Administration Portal
                    and manage visitor entry and exit.
                </p>

                <form onSubmit={handleLogin}>

                    <div className="login-form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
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
                                onChange={e => setPassword(e.target.value)}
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
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Login"}
                    </button>

                </form>

                <div className="login-footer">
                    <p>Authorized Security Personnel Only</p>
                    <span>Chitkara University | UniPass</span>
                </div>

            </div>
        </div>
    );
}

export default SecurityLogin;
