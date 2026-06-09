import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { canManage } from "../utils/roleUtils";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error("Email and password are required");
    try {
      const user = await login(form);
      toast.success("Logged in successfully");
      navigate(canManage(user) ? "/dashboard" : "/events");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    }
  };

  return <><Navbar /><main className="auth-page"><form className="form auth-card" onSubmit={submit}><h1>Login</h1><label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label><label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label><button className="btn">Login</button><p>New here? <Link to="/signup">Create account</Link></p></form></main></>;
}
