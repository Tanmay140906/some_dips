import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { canManage } from "../utils/roleUtils";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">ClubVault</Link>
      <div className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/events">Events</NavLink>
        {isAuthenticated && <NavLink to="/favourites">Favourites</NavLink>}
        {canManage(user) && <NavLink to="/dashboard">Dashboard</NavLink>}
        {isAuthenticated && <NavLink to="/profile">Profile</NavLink>}
        {!isAuthenticated ? (
          <>
            <NavLink to="/login">Login</NavLink>
            <Link className="btn btn-sm" to="/signup">Signup</Link>
          </>
        ) : (
          <button className="link-button" onClick={handleLogout}>Logout</button>
        )}
      </div>
    </nav>
  );
}
