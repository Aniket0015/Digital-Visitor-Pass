
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../controllers/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isStaffOrSecurity =
    user?.role === "HOST" || user?.role === "SECURITY";

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-badge">U</span>
          <span>UniPass</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={`nav-menu ${menuOpen ? "open" : ""}`}>
          <div className="nav-links">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
              onClick={closeMenu}
            >
              Home
            </NavLink>

            <NavLink
              to="/apply"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
              onClick={closeMenu}
            >
              Apply Pass
            </NavLink>

            <NavLink
              to="/track"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
              onClick={closeMenu}
            >
              Track Pass
            </NavLink>

            <NavLink
              to="/map"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
              onClick={closeMenu}
            >
              Live Map
            </NavLink>

            <NavLink
<<<<<<< HEAD
              to="/security"
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
=======
              to="/security/login"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
>>>>>>> deepti
              onClick={closeMenu}
            >
              {isStaffOrSecurity ? "Operations Portal" : "Staff / Gate"}
            </NavLink>
          </div>

          <div className="nav-actions">
            {user ? (
              <>
                <span className="user-pill">
                  <span>{user.fullName}</span>
                  <span className="role-tag">{user.role}</span>
                </span>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-outline"
                  onClick={closeMenu}
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  className="btn btn-primary"
                  onClick={closeMenu}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
