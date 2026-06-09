import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { getProfile } from "../api/userApi";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getProfile()
      .then((res) => setProfile(res.data.data?.user || res.data.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load profile"))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return <><Navbar /><main className="auth-page">{loading ? <Loader /> : error ? <ErrorMessage message={error} /> : <div className="auth-card profile-card"><h1>Profile</h1><p><b>Name:</b> {profile?.name}</p><p><b>Email:</b> {profile?.email}</p><p><b>Role:</b> {profile?.role}</p><button className="btn" onClick={handleLogout}>Logout</button></div>}</main></>;
}
