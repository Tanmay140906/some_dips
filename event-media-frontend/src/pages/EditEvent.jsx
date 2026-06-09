import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import DashboardLayout from "../components/DashboardLayout";
import CreateEventForm from "../components/CreateEventForm";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { getEventById, updateEvent } from "../api/eventApi";

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getEventById(id)
      .then((res) => setEvent(res.data.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load event"))
      .finally(() => setLoading(false));
  }, [id]);

  const submit = async (form, coverImage) => {
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (coverImage) formData.append("coverImage", coverImage);
    try {
      await updateEvent(id, formData);
      toast.success("Event updated");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "You are not allowed to perform this action");
      navigate("/dashboard");
    }
  };

  return <DashboardLayout><h1>Edit Event</h1>{loading ? <Loader /> : error ? <ErrorMessage message={error} /> : <CreateEventForm initialData={event} onSubmit={submit} submitText="Update Event" />}</DashboardLayout>;
}
