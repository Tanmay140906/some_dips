import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user, logout } = useAuth();
  return (
    <aside className="sidebar">
      <h2>Dashboard</h2>
      {user?.role === "admin" && <span className="badge blue">Admin View</span>}
      <NavLink to="/dashboard">Overview</NavLink>
      <NavLink to="/dashboard/create-event">Create Event</NavLink>
      <NavLink to="/dashboard/upload-media">Upload Media</NavLink>
      <NavLink to="/profile">Profile</NavLink>
      <button onClick={logout}>Logout</button>
    </aside>
  );
}
