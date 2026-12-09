import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./VisitorPages.css";
import Navbar from "../../components/Navbar";
import { trackVisitorPass } from "../../services/visitorService";
import { useAuth } from "../../controllers/AuthContext";

function TrackRequest() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const initialEmail = searchParams.get("email") || user?.email || "";
  const [email, setEmail] = useState(initialEmail);
  const [visitor, setVisitor] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchRequestByEmail = async (targetEmail) => {
    const cleanEmail = targetEmail.trim();
    if (!cleanEmail) {
      setMessage("Please enter your registered email.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const data = await trackVisitorPass(cleanEmail);
      setVisitor(data);
      setMessage("Registration request found!");
    } catch (error) {
      setVisitor(null);
      setMessage(error.message || "No request found for this email.");
    } finally {
      setLoading(false);
    }
  };

  // Auto-load status if redirected from /apply?email=... or logged-in session has email
  useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
      fetchRequestByEmail(initialEmail);
    }
  }, [initialEmail]);

  const handleTrack = (e) => {
    e.preventDefault();
    fetchRequestByEmail(email);
  };

  return (
    <>
      <Navbar />
      <div className="visitor-page">
        <div className="visitor-nav">
          <Link to="/apply">Register</Link>
          {visitor?.passCode && (
            <Link to={`/pass/${visitor.passCode}`}>Visitor Pass</Link>
          )}
          <Link to="/track">Track Request</Link>
        </div>

        <div className="visitor-card">
          <h1>Track Visitor Request</h1>

          <form onSubmit={handleTrack}>
            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Checking..." : "Track Request"}
            </button>
          </form>

          {message && <p>{message}</p>}

          {visitor && (
            <div>
              <h2>Visitor Details</h2>

              <p>
                <strong>Name:</strong> {visitor.name || visitor.fullName}
              </p>

              <p>
                <strong>Email:</strong> {visitor.email}
              </p>

              <p>
                <strong>Purpose:</strong> {visitor.purpose}
              </p>

              <p>
                <strong>Date:</strong> {visitor.visitDate || visitor.date}
              </p>

              {visitor.passCode && (
                <p>
                  <strong>Pass Code:</strong> {visitor.passCode}
                </p>
              )}

              <p>
                <strong>Status:</strong>{" "}
                <span className="status">{visitor.status || "PENDING"}</span>
              </p>

              {visitor.status === "APPROVED" && visitor.passCode && (
                <Link to={`/pass/${visitor.passCode}`}>
                  View Digital Visitor Pass
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default TrackRequest;