import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useAuth } from "../../controllers/AuthContext";

const Home = () => {
  const { user, logout } = useAuth();
  const isStaffOrSecurity = user?.role === "HOST" || user?.role === "SECURITY";

  return (
    <div className="page-shell">
      <Navbar />

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-eyebrow">College Digital Visitor Pass Portal</span>
            <h1 className="hero-title">
              Apply, Approve &amp; Track Campus Visits in Real Time
            </h1>
            <p className="hero-subtitle">
              Visitors can request a digital college pass in seconds, staff
              approve visits, gate security verifies QR passes on arrival, and
              everyone authorized can monitor live campus movement toward the
              destination block.
            </p>

            <div className="hero-cta">
              <Link to="/apply" className="btn btn-primary btn-lg">
                Apply for Visitor Pass
              </Link>
              <Link to="/track" className="btn btn-outline btn-lg">
                Track / My Passes
              </Link>
              {isStaffOrSecurity ? (
                <Link to="/dashboard" className="btn btn-outline btn-lg">
                  Open {user.role === "HOST" ? "Staff Approvals" : "Gate Security"}
                </Link>
              ) : (
                <Link to="/map" className="btn btn-outline btn-lg">
                  Live Campus Map
                </Link>
              )}
            </div>
          </div>

          <div className="hero-card">
            {user ? (
              <>
                <h3>Signed In: {user.fullName}</h3>
                <p>Active account stored in MySQL (`unipass`).</p>
                <div className="session-details">
                  <div className="session-row">
                    <span className="session-label">Email</span>
                    <span className="session-value">{user.email}</span>
                  </div>
                  <div className="session-row">
                    <span className="session-label">Role</span>
                    <span className="session-value">{user.role}</span>
                  </div>
                </div>
                <div style={{ display: "grid", gap: "0.6rem" }}>
                  {isStaffOrSecurity ? (
                    <Link to="/dashboard" className="btn btn-primary btn-block">
                      Go to {user.role === "HOST" ? "Staff Approval Queue" : "Security Gate Portal"}
                    </Link>
                  ) : (
                    <Link to="/apply" className="btn btn-primary btn-block">
                      Request New Visitor Pass
                    </Link>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline btn-block"
                    onClick={logout}
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>Visitor, Staff &amp; Security Access</h3>
                <p>
                  Visitors can apply right away or sign up to view pass history.
                  Staff and Security sign in to approve requests and monitor live
                  visitors.
                </p>
                <div className="session-details">
                  <div className="session-row">
                    <span className="session-label">Step 1</span>
                    <span className="session-value">Visitor applies online</span>
                  </div>
                  <div className="session-row">
                    <span className="session-label">Step 2</span>
                    <span className="session-value">Host / Staff approves</span>
                  </div>
                  <div className="session-row">
                    <span className="session-label">Step 3</span>
                    <span className="session-value">Gate Check-In &amp; Live Map</span>
                  </div>
                </div>
                <div style={{ display: "grid", gap: "0.6rem" }}>
                  <Link to="/signup" className="btn btn-primary btn-block">
                    Sign Up (Visitor / Staff / Security)
                  </Link>
                  <Link to="/login" className="btn btn-outline btn-block">
                    Existing Account Login
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Core Portal Workflow</h2>
            <p>End-to-end campus access control backed by Spring Boot &amp; MySQL.</p>
          </div>

          <div className="features-grid">
            <article className="feature-card">
              <div className="feature-icon">01</div>
              <h3>Visitor Application &amp; QR Pass</h3>
              <p>
                Visitors pick their destination campus block, host staff member,
                visit time slot, and receive a unique trackable pass code + QR.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon">02</div>
              <h3>Two-Step Staff &amp; Gate Control</h3>
              <p>
                Staff approve or reject incoming requests, and Main Gate Security
                checks visitors in and out with full audit timestamps.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon">03</div>
              <h3>Real-Time Route Tracking</h3>
              <p>
                On-campus visitors stream live browser GPS coordinates over SSE,
                drawing their live location and path to the destination building.
              </p>
            </article>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
