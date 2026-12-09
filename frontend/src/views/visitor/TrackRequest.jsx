import React, { useState } from "react";
import "./VisitorPages.css";

function TrackRequest() {
  const [email, setEmail] = useState("");
  const [visitor, setVisitor] = useState(null);
  const [message, setMessage] = useState("");

  const handleTrack = () => {
    let savedVisitor = null;

    try {
      savedVisitor = JSON.parse(
        localStorage.getItem("visitor")
      );
    } catch (error) {
      console.error("Invalid visitor data", error);
    }

    if (
      savedVisitor &&
      savedVisitor.email?.trim().toLowerCase() ===
      email.trim().toLowerCase()
    ) {
      setVisitor(savedVisitor);
      setMessage("Registration request found!");
    } else {
      setVisitor(null);
      setMessage("No request found for this email.");
    }
  };

  return (
    <>
    <Navbar/>
    <div className="visitor-page">

      <div className="visitor-nav">
        <a href="/">Register</a>
        <a href="/visitor-pass">Visitor Pass</a>
        <a href="/track-request">Track Request</a>
      </div>

      <div className="visitor-card">

        <h1>Track Visitor Request</h1>

        <input
          type="email"
          placeholder="Enter your registered email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <button onClick={handleTrack}>
          Track Request
        </button>

        <p>{message}</p>

        {visitor && (
  <div className="visitor-details">

    <h2>Visitor Details</h2>

    <p><strong>Name:</strong> {visitor.name}</p>

    <p><strong>Email:</strong> {visitor.email}</p>

    <p><strong>Phone:</strong> {visitor.phone}</p>

    <p><strong>Purpose:</strong> {visitor.purpose}</p>

    <p><strong>Person to Meet:</strong> {visitor.person}</p>

    <p><strong>Visit Date:</strong> {visitor.date}</p>
    
    <p><strong>Visit Time:</strong> {visitor.time}</p>

    <p>
      <strong>Status:</strong>
      <span className="status"> Pending</span>
    </p>

  </div>
        )}
              </div>
    </div>
    </>
  );
}

export default TrackRequest;
