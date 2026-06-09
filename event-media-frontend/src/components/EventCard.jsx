import { Link } from "react-router-dom";
import { formatDate } from "../utils/formatDate";

export default function EventCard({ event }) {
  return (
    <article className="card event-card">
      <img src={event.coverImage || "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900"} alt={event.name} />
      <div className="card-body">
        <div className="card-top"><span className="badge">{event.category || "General"}</span><span className="badge muted">{event.visibility || "public"}</span></div>
        <h3>{event.name}</h3>
        <p className="small">{formatDate(event.date)}</p>
        <p>{event.description?.slice(0, 120) || "No description available."}</p>
        <Link className="btn full" to={`/events/${event._id}`}>View Album</Link>
      </div>
    </article>
  );
}
