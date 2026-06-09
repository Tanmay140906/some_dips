import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { signupUser } from "../api/authApi";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "viewer" });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.role) return toast.error("All fields are required");
    try {
      await signupUser(form);
      toast.success("Signup successful. Please login.");
      navigate("/login");
    } catch (error) {
      toast.error(error.response?.data?.message || "Signup failed");
    }
  };

  return <><Navbar /><main className="auth-page"><form className="form auth-card" onSubmit={submit}><h1>Signup</h1><label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label><label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label><label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label><label>Role<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="viewer">Viewer</option><option value="club_member">Club Member</option></select></label><button className="btn">Signup</button><p>Already have an account? <Link to="/login">Login</Link></p></form></main></>;
}
