import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import EventCard from "../components/EventCard";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import { getEvents } from "../api/eventApi";
import { useAuth } from "../context/AuthContext";
import { canManage } from "../utils/roleUtils";

export default function Home() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEvents({ sortBy: "date" })
      .then((res) => setEvents((res.data.data || []).slice(0, 6)))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <section className="hero">
          <div>
            <span className="eyebrow">Club media, finally organized</span>
            <h1>One Place for Every Club Event Memory</h1>
            <p>Upload, organize, discover, and share photos and videos from every club event in one centralized platform.</p>
            <div className="hero-actions">
              <Link className="btn" to="/events">Explore Events</Link>
              {canManage(user) && <Link className="btn secondary" to="/dashboard/create-event">Create Event</Link>}
            </div>
          </div>
        </section>
        <section className="section">
          <div className="section-head"><h2>Recent Events</h2><Link to="/events">View all</Link></div>
          {loading ? <Loader /> : events.length ? <div className="grid events-grid">{events.map((event) => <EventCard event={event} key={event._id} />)}</div> : <EmptyState title="No events found" />}
        </section>
        <section className="section why-grid">
          <div className="info-card"><h3>Event-wise albums</h3><p>Keep photos and videos grouped under the correct event.</p></div>
          <div className="info-card"><h3>Simple access control</h3><p>Public and private media stay clearly separated.</p></div>
          <div className="info-card"><h3>Social actions</h3><p>Users can like, comment, download, share, and favourite.</p></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
