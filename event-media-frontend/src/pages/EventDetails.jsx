import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import MediaCard from "../components/MediaCard";
import MediaModal from "../components/MediaModal";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import { getEventById } from "../api/eventApi";
import { getEventMedia } from "../api/mediaApi";
import { useAuth } from "../context/AuthContext";
import { canManage } from "../utils/roleUtils";
import { formatDate } from "../utils/formatDate";

export default function EventDetails() {
  const { eventId } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [media, setMedia] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getEventById(eventId), getEventMedia(eventId)])
      .then(([eventRes, mediaRes]) => {
        setEvent(eventRes.data.data);
        setMedia(mediaRes.data.data || []);
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load event"))
      .finally(() => setLoading(false));
  }, [eventId]);

  const updateSelected = (updated) => {
    setSelectedMedia(updated);
    setMedia((prev) => prev.map((item) => item._id === updated._id ? updated : item));
  };

  return <><Navbar /><main>{loading ? <Loader /> : error ? <section className="section"><ErrorMessage message={error} /></section> : event && <><section className="event-banner" style={{ backgroundImage: `linear-gradient(90deg, rgba(15,23,42,.82), rgba(15,23,42,.35)), url(${event.coverImage || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200"})` }}><div><span className="badge">{event.visibility}</span><h1>{event.name}</h1><p>{formatDate(event.date)} · {event.category}</p><p>{event.description}</p>{canManage(user) && <Link className="btn" to="/dashboard/upload-media">Upload Media</Link>}</div></section><section className="section"><h2>Media Gallery</h2>{media.length ? <div className="media-grid">{media.map((item) => <MediaCard key={item._id} media={item} onClick={setSelectedMedia} />)}</div> : <EmptyState title="No media uploaded yet" />}</section></>}</main><MediaModal media={selectedMedia} onClose={() => setSelectedMedia(null)} onDeleted={(id) => setMedia((prev) => prev.filter((item) => item._id !== id))} onUpdated={updateSelected} /></>;
}
