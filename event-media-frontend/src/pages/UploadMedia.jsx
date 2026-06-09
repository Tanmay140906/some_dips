import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardLayout from "../components/DashboardLayout";
import UploadForm from "../components/UploadForm";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { getMyEvents } from "../api/dashboardApi";
import { uploadMedia } from "../api/mediaApi";

export default function UploadMedia() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyEvents()
      .then((res) => setEvents(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || "Could not load events"))
      .finally(() => setLoading(false));
  }, []);

  const submit = async ({ eventId, visibility, files }) => {
    if (!eventId) return toast.error("Event is required");
    if (!files.length) return toast.error("Select at least one file");
    if (files.some((file) => !file.type.startsWith("image/") && !file.type.startsWith("video/"))) return toast.error("Only image/video files are allowed");
    const formData = new FormData();
    formData.append("eventId", eventId);
    formData.append("visibility", visibility);
    files.forEach((file) => formData.append("media", file));
    try {
      await uploadMedia(formData);
      toast.success("Media uploaded");
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    }
  };

  return <DashboardLayout><h1>Upload Media</h1>{loading ? <Loader /> : error ? <ErrorMessage message={error} /> : <UploadForm events={events} onSubmit={submit} />}</DashboardLayout>;
}
