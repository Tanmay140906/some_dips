import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function NotFound() {
  return <><Navbar /><main className="page-center"><h1>404</h1><p>Page not found.</p><Link className="btn" to="/">Go Home</Link></main></>;
}
