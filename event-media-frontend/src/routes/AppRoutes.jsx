import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Events from "../pages/Events";
import EventDetails from "../pages/EventDetails";
import Dashboard from "../pages/Dashboard";
import CreateEvent from "../pages/CreateEvent";
import EditEvent from "../pages/EditEvent";
import UploadMedia from "../pages/UploadMedia";
import Favourites from "../pages/Favourites";
import Profile from "../pages/Profile";
import NotFound from "../pages/NotFound";
import ProtectedRoute from "../components/ProtectedRoute";
import RoleProtectedRoute from "../components/RoleProtectedRoute";

export default function AppRoutes() {
  const managerRoles = ["admin", "club_member"];
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/events" element={<Events />} />
      <Route path="/events/:eventId" element={<EventDetails />} />
      <Route path="/favourites" element={<ProtectedRoute><Favourites /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/dashboard" element={<RoleProtectedRoute allowedRoles={managerRoles}><Dashboard /></RoleProtectedRoute>} />
      <Route path="/dashboard/create-event" element={<RoleProtectedRoute allowedRoles={managerRoles}><CreateEvent /></RoleProtectedRoute>} />
      <Route path="/dashboard/upload-media" element={<RoleProtectedRoute allowedRoles={managerRoles}><UploadMedia /></RoleProtectedRoute>} />
      <Route path="/dashboard/edit-event/:id" element={<RoleProtectedRoute allowedRoles={managerRoles}><EditEvent /></RoleProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
