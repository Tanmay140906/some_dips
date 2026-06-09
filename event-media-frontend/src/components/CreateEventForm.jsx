import { useState } from "react";

export default function CreateEventForm({ initialData = {}, onSubmit, submitText = "Save Event" }) {
  const [form, setForm] = useState({
    name: initialData.name || "",
    description: initialData.description || "",
    date: initialData.date ? initialData.date.slice(0, 10) : "",
    category: initialData.category || "",
    visibility: initialData.visibility || "public"
  });
  const [coverImage, setCoverImage] = useState(null);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (e) => {
    e.preventDefault();
    onSubmit(form, coverImage);
  };

  return (
    <form className="form card padded" onSubmit={submit}>
      <label>Event name<input value={form.name} onChange={(e) => update("name", e.target.value)} required /></label>
      <label>Description<textarea value={form.description} onChange={(e) => update("description", e.target.value)} required /></label>
      <label>Date<input type="date" value={form.date} onChange={(e) => update("date", e.target.value)} required /></label>
      <label>Category<input value={form.category} onChange={(e) => update("category", e.target.value)} required placeholder="Cultural, Workshop, Trip..." /></label>
      <label>Visibility<select value={form.visibility} onChange={(e) => update("visibility", e.target.value)} required><option value="public">Public</option><option value="private">Private</option></select></label>
      <label>Cover image<input type="file" accept="image/*" onChange={(e) => setCoverImage(e.target.files[0])} /></label>
      <button className="btn" type="submit">{submitText}</button>
    </form>
  );
}
