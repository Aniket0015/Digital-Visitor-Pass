
import React, { useState } from "react";
import "./Register.css";
import { registerVisitor } from "../../services/securityApi";
import Navbar from "../../components/Navbar";

function Register() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [purpose, setPurpose] = useState("");
    const [person, setPerson] = useState("");
    const [date, setDate] = useState("");

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();


        setError("");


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


            // Send visitor details to Spring Boot
            const response = await registerVisitor(visitor);

            alert("Registration Successful! Your request is pending approval.");


            console.log("Registered visitor:", response);

            console.log("Saved visitor:", response);


         
            setName("");
            setEmail("");
            setPhone("");
            setPurpose("");
            setPerson("");
            setDate("");
                navigation.navigate("/pass/:passCode");

        } catch (err) {

            console.error("Registration failed:", err);
            setError(err.message || "Unable to submit registration.");

        } finally {
            setLoading(false);
        }
    };

    return (

      <>
      <Navbar/>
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

                        pattern="[0-9]{10}"
                        title="Enter a valid 10-digit phone number"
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

                        min={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setDate(e.target.value)}
                        required
                    />


                    {error && (
                        <p className="registration-error">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Submitting..." : "Submit Registration"}
                    </button>


                    <p className="registration-note">
                        Your request will remain pending until approved by campus security.
                    </p>

                </form>

            </div>

        </div>
</>
    );
}

export default Register;
