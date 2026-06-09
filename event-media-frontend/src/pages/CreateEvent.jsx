import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import DashboardLayout from "../components/DashboardLayout";
import CreateEventForm from "../components/CreateEventForm";
import { createEvent } from "../api/eventApi";

export default function CreateEvent() {
  const navigate = useNavigate();
  const submit = async (form, coverImage) => {
    if (!form.name || !form.description || !form.date || !form.category || !form.visibility) return toast.error("All event fields are required");
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (coverImage) formData.append("coverImage", coverImage);
    try {
      await createEvent(formData);
      toast.success("Event created");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not create event");
    }
  };
  return <DashboardLayout><h1>Create Event</h1><CreateEventForm onSubmit={submit} submitText="Create Event" /></DashboardLayout>;
}
