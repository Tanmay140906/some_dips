import { Download } from "lucide-react";

export default function DownloadButton({ onClick }) {
  return <button className="icon-btn" onClick={onClick}><Download size={18} /> Download</button>;
}
