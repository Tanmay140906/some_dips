import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import MediaCard from "../components/MediaCard";
import MediaModal from "../components/MediaModal";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import ErrorMessage from "../components/ErrorMessage";
import { getFavourites } from "../api/userApi";

export default function Favourites() {
  const [media, setMedia] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getFavourites()
      .then((res) => setMedia(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || "Could not load favourites"))
      .finally(() => setLoading(false));
  }, []);

  return <><Navbar /><main className="section"><h1>Your Favourites</h1>{loading ? <Loader /> : error ? <ErrorMessage message={error} /> : media.length ? <div className="media-grid">{media.map((item) => <MediaCard key={item._id} media={item} onClick={setSelectedMedia} />)}</div> : <EmptyState title="No favourites yet" />}</main><MediaModal media={selectedMedia} onClose={() => setSelectedMedia(null)} onDeleted={(id) => setMedia((prev) => prev.filter((item) => item._id !== id))} onUpdated={(updated) => setMedia((prev) => prev.map((item) => item._id === updated._id ? updated : item))} /></>;
}
