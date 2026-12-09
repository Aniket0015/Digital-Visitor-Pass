import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import "./VisitorPages.css";
import Navbar from "../../components/Navbar";
import { trackVisitorPass } from "../../services/visitorService";
import { useAuth } from "../../controllers/AuthContext";

function VisitorPass() {
  const { user } = useAuth();
  const { passCode } = useParams();
  const [searchParams] = useSearchParams();

  const [visitor, setVisitor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const targetEmail =
      searchParams.get("email") ||
      (passCode && passCode.includes("@") ? passCode : "") ||
      user?.email;

    if (!targetEmail) {
      setLoading(false);
      setError("No registered email found for this pass.");
      return;
    }

    trackVisitorPass(targetEmail)
      .then((data) => {
        setVisitor(data);
        setError("");
      })
      .catch((err) => {
        setVisitor(null);
        setError(err.message || "No visitor pass found.");
      })
      .finally(() => setLoading(false));
  }, [user, passCode, searchParams]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="visitor-page">
          <div className="visitor-card">
            <h2>Loading Visitor Pass...</h2>
          </div>
        </div>
      </>
    );
  }

  if (!visitor) {
    return (
      <>
        <Navbar />
        <div className="visitor-page">
          <div className="visitor-card">
            <h2>{error || "No visitor details found"}</h2>
            <Link to="/track">Go to Track Request</Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="visitor-page">
        <div className="visitor-card">
          <h1>Digital Visitor Pass</h1>

          <p><strong>Pass ID:</strong> VIS-{visitor.id}</p>

          <p><strong>Name:</strong> {visitor.name}</p>

          <p><strong>Email:</strong> {visitor.email}</p>

          <p><strong>Phone:</strong> {visitor.phone}</p>

          <p><strong>Purpose:</strong> {visitor.purpose}</p>

          <p><strong>Person to Meet:</strong> {visitor.person}</p>

          <p><strong>Date:</strong> {visitor.date || visitor.visitDate}</p>

          <p>
            <strong>Status:</strong>{" "}
            <span className="status">{visitor.status || "PENDING"}</span>
          </p>
         
        </div>
      </div>
    </>
  );
}

export default VisitorPass;