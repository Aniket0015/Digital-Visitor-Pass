
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function SecurityLogin() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    function handleLogin(e) {
        e.preventDefault();

        // Check empty fields
        if (email.trim() === "" || password.trim() === "") {
            setError("Please fill in all fields.");
            return;
        }

        // Gmail validation using regex
        const emailPattern = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

        if (!emailPattern.test(email)) {
            setError("Please enter a valid Gmail address.");
            return;
        }

        // Demo security login credentials
        if (
            email === "security@gmail.com" &&
            password === "security123"
        ) {
            localStorage.setItem("role", "SECURITY");
            localStorage.setItem("securityEmail", email);

            setError("");
            navigate("/security/dashboard");
        } else {
            setError("Invalid email or password.");
        }
    }

    return (
        <div className="security-login">

            <h2>Security Login</h2>
            <p>Login to access the Security Dashboard</p>

            <form onSubmit={handleLogin}>

                <div>
                    <label>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your Gmail"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            setError("");
                        }}
                        required
                    />
                </div>

                <div>
                    <label>Password</label>

                    <div style={{ position: "relative" }}>
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setError("");
                            }}
                            required
                            style={{ width: "100%", paddingRight: "45px" }}
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: "absolute",
                                right: "10px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                border: "none",
                                background: "none",
                                cursor: "pointer"
                            }}
                        >
                            {showPassword ? "🙈" : "👁️"}
                        </button>
                    </div>
                </div>

                {error && (
                    <p style={{ color: "red" }}>{error}</p>
                )}

                <button type="submit">
                    Login
                </button>

            </form>
        </div>
    );
}

export default SecurityLogin;
