import { useState } from "react";

export default function UploadForm({ events, onSubmit }) {
  const [eventId, setEventId] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [files, setFiles] = useState([]);

  const pickFiles = (e) => setFiles(Array.from(e.target.files || []));

  const submit = (e) => {
    e.preventDefault();
    onSubmit({ eventId, visibility, files });
  };

  return (
    <form className="form card padded" onSubmit={submit}>
      <label>Select event<select value={eventId} onChange={(e) => setEventId(e.target.value)} required><option value="">Choose event</option>{events.map((event) => <option key={event._id} value={event._id}>{event.name}</option>)}</select></label>
      <label>Visibility<select value={visibility} onChange={(e) => setVisibility(e.target.value)} required><option value="public">Public</option><option value="private">Private</option></select></label>
      <label>Select photos/videos<input type="file" multiple accept="image/*,video/*" onChange={pickFiles} required /></label>
      <div className="preview-grid">
        {files.map((file) => (
          <div className="file-preview" key={file.name}>
            {file.type.startsWith("image/") ? <img src={URL.createObjectURL(file)} alt={file.name} /> : <video src={URL.createObjectURL(file)} muted controls />}
            <p>{file.name}</p>
            <span>{Math.round(file.size / 1024)} KB</span>
          </div>
        ))}
      </div>
      <button className="btn" type="submit">Upload Media</button>
    </form>
  );
}
