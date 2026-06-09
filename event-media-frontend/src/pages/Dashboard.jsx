import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import { getDashboardStats, getMyEvents } from "../api/dashboardApi";
import { formatDate } from "../utils/formatDate";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getDashboardStats(), getMyEvents()])
      .then(([statsRes, eventsRes]) => {
        setStats(statsRes.data.data || {});
        setEvents(eventsRes.data.data || []);
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    ["Total Events", stats?.totalEvents],
    ["Total Media", stats?.totalMedia],
    ["Public Media", stats?.publicMedia],
    ["Private Media", stats?.privateMedia],
    ["Total Likes", stats?.totalLikes],
    ["Total Comments", stats?.totalComments],
    ["Total Downloads", stats?.totalDownloads]
  ];

  return <DashboardLayout><h1>Dashboard</h1>{loading ? <Loader /> : error ? <ErrorMessage message={error} /> : <><div className="stats-grid">{cards.map(([label, value]) => <div className="stat-card" key={label}><span>{label}</span><b>{value ?? 0}</b></div>)}</div><div className="section-head"><h2>My Events</h2><Link className="btn btn-sm" to="/dashboard/create-event">Create Event</Link></div>{events.length ? <div className="table-card"><table><thead><tr><th>Name</th><th>Date</th><th>Category</th><th>Visibility</th><th>Action</th></tr></thead><tbody>{events.map((event) => <tr key={event._id}><td>{event.name}</td><td>{formatDate(event.date)}</td><td>{event.category}</td><td>{event.visibility}</td><td><Link to={`/dashboard/edit-event/${event._id}`}>Edit</Link></td></tr>)}</tbody></table></div> : <EmptyState title="No events created yet" />}</>}</DashboardLayout>;
}
