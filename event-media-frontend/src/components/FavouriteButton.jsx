import { Star } from "lucide-react";

export default function FavouriteButton({ onClick }) {
  return <button className="icon-btn" onClick={onClick}><Star size={18} /> Favourite</button>;
}
