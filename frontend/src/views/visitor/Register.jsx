import React, { useState } from "react";
import "./Register.css";
import { registerVisitor } from "../../services/securityApi";

function Register() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [purpose, setPurpose] = useState("");
    const [person, setPerson] = useState("");
    const [date, setDate] = useState("");

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const visitor = {
            name,
            email,
            phone,
            purpose,
            person,
            visitDate: date
        };

        try {
            setLoading(true);

            const response = await registerVisitor(visitor);

            alert("Registration Successful! Your request is pending approval.");

            console.log("Registered visitor:", response);

            // Clear form after successful registration
            setName("");
            setEmail("");
            setPhone("");
            setPurpose("");
            setPerson("");
            setDate("");

        } catch (error) {
            console.error("Registration failed:", error);
            alert(error.message || "Unable to submit registration.");
        } finally {
            setLoading(false);
        }
    };

    return (
      <>
      <navbar/>
        <div className="registration-container">
            <div className="registration-form">

                <h1>Visitor Registration Form</h1>

                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        placeholder="Enter Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />

                    <input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="tel"
                        placeholder="Enter Phone Number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                    />

                    <input
                        type="text"
                        placeholder="Purpose of Visit"
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        required
                    />

                    <input
                        type="text"
                        placeholder="Person to Meet"
                        value={person}
                        onChange={(e) => setPerson(e.target.value)}
                        required
                    />

                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Submitting..." : "Submit Registration"}
                    </button>

                </form>

            </div>
        </div>
        </>
    );
}

export default Register;