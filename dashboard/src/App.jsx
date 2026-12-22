import { Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "motion/react";
import AdminDashboard from "./components/AdminDashboard";
import MonitoringDashboard from "./components/MonitoringDashboard";
import CreateNotice from "./components/Menu/CreateNotice";
import AdminLayout from "./components/AdminLayout";
import CreateNotes from "./components/Menu/CreateNotes";
import CreateTopper from "./components/Menu/CreateTopper";
import CreateSyllabus from "./components/Menu/CreateSyllabus";
import CreatePYQ from "./components/Menu/CreatePyq";

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="monitoring" element={<MonitoringDashboard />} />
          <Route path="create-notice" element={<CreateNotice />} />
          <Route path="create-notes" element={<CreateNotes />} />
          <Route path="create-pyq" element={<CreatePYQ />} />
          <Route path="create-topper" element={<CreateTopper />} />
          <Route path="create-syllabus" element={<CreateSyllabus />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </MotionConfig>
  );
}

export default App;
