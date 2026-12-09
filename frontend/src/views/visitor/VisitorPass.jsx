import React from "react";
import "./VisitorPages.css";

function VisitorPass() {

  let visitor = null;

  try {
    visitor = JSON.parse(
      localStorage.getItem("visitor")
    );
  } catch (error) {
    console.error("Invalid visitor data", error);
  }

  if (!visitor) {
    return (
      <>
      <navbar/>
      <div className="visitor-page">
        <div className="visitor-card">
          <h2>No visitor details found</h2>
        </div>
      </div>
      </>
    )
  }

  return (
    <>
    <div className="visitor-page">

      <div className="visitor-nav">
        <a href="/register">Register</a>
        <a href="/visitor-pass">Visitor Pass</a>
        <a href="/track-request">Track Request</a>
      </div>

      <div className="visitor-card">

        <h1>Digital Visitor Pass</h1>

        <p>
          <strong>Name:</strong> {visitor.name}
        </p>

        <p>
          <strong>Email:</strong> {visitor.email}
        </p>

        <p>
          <strong>Phone:</strong> {visitor.phone}
        </p>

        <p>
          <strong>Purpose:</strong> {visitor.purpose}
        </p>

        <p>
          <strong>Person to Meet:</strong> {visitor.person}
        </p>

        <p>
          <strong>Date:</strong> {visitor.date}
        </p>

        <p>
          <strong>Status:</strong>{" "}
          <span className="status">Pending</span>
        </p>

      </div>

    </div>
    </>
  )
}

export default VisitorPass;