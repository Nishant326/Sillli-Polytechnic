import { Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "./context/ThemeContext";
import AdminDashboard from "./components/AdminDashboard";
import MonitoringDashboard from "./components/MonitoringDashboard";
import CreateNotice from "./components/Menu/CreateNotice";
import AdminLayout from "./components/AdminLayout";
import CreateNotes from "./components/Menu/CreateNotes";
import CreateTopper from "./components/Menu/CreateTopper";
import CreateSyllabus from "./components/Menu/CreateSyllabus";
import CreatePYQ from "./components/Menu/CreatePyq";
import ManageEvents from "./components/Menu/ManageEvents";
import ManageGallery from "./components/Menu/ManageGallery";
import ManageAlumni from "./components/Menu/ManageAlumni";

function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <Routes>
          <Route path="/" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="monitoring" element={<MonitoringDashboard />} />
            <Route path="create-notice" element={<CreateNotice />} />
            <Route path="manage-events" element={<ManageEvents />} />
            <Route path="manage-gallery" element={<ManageGallery />} />
            <Route path="create-syllabus" element={<CreateSyllabus />} />
            <Route path="create-notes" element={<CreateNotes />} />
            <Route path="create-pyq" element={<CreatePYQ />} />
            <Route path="create-topper" element={<CreateTopper />} />
            <Route path="manage-alumni" element={<ManageAlumni />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
