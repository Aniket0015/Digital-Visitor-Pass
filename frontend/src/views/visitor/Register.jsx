import React, { useState } from "react";
import "./Register.css";
import Navbar from "../../components/Navbar";

function Register() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [purpose, setPurpose] = useState("");
  const [person, setPerson] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const visitor = {
      name,
      email,
      phone,
      purpose,
      person,
      date,
      time
    };

    localStorage.setItem(
      "visitor",
      JSON.stringify(visitor)
    );

    alert("Registration Successful!");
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
          <input
          type="time"
          value={time}
           onChange={(e) => setTime(e.target.value)}
          required
          />

          <button type="submit">
            Submit Registration
          </button>

        </form>

      </div>
    </div>
  </>
  );
}

export default Register;