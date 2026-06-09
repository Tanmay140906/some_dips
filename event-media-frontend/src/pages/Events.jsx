import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import EventCard from "../components/EventCard";
import SearchSortBar from "../components/SearchSortBar";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import { getEvents } from "../api/eventApi";

export default function Events() {
  const [filters, setFilters] = useState({ search: "", sortBy: "date", category: "", visibility: "" });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      getEvents(filters)
        .then((res) => { setEvents(res.data.data || []); setError(""); })
        .catch((err) => setError(err.response?.data?.message || "Could not load events"))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [filters]);

  return <><Navbar /><main className="section"><h1>Explore Events</h1><SearchSortBar filters={filters} setFilters={setFilters} />{loading ? <Loader /> : error ? <ErrorMessage message={error} /> : events.length ? <div className="grid events-grid">{events.map((event) => <EventCard key={event._id} event={event} />)}</div> : <EmptyState title="No events found" />}</main></>;
}
