import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        Rent & Flatmate Finder
      </Link>
      <div className="links">
        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}

        {user?.role === "owner" && (
          <>
            <Link to="/owner">My Listings</Link>
            <Link to="/owner/interests">Interest Requests</Link>
          </>
        )}

        {user?.role === "tenant" && (
          <>
            <Link to="/tenant/profile">My Profile</Link>
            <Link to="/tenant/browse">Browse Listings</Link>
            <Link to="/tenant/interests">My Interests</Link>
          </>
        )}

        {user?.role === "admin" && <Link to="/admin">Admin Panel</Link>}

        {user && (
          <>
            <span className="muted">{user.name} ({user.role})</span>
            <button className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
