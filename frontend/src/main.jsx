import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { MotionConfig } from "motion/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";

import PortalLayout from "./PortalLayout";
import HomePage from "./landing_page/home/HomePage.jsx";
import About from "./landing_page/about/About.jsx";
import NoticePage from "./landing_page/notice/NoticePage.jsx";
import ResultMain from "./landing_page/study_materials/StudyMaterial.jsx";
import MainTopper from "./landing_page/topper/MainTopper.jsx";
import Syllabus from "./landing_page/syllabus/Syllaus.jsx";
import LoginPage from "./component/LoginPage.jsx";
import ActivationPage from "./component/ActivationPage.jsx";
import PrivateRoute from "./PrivateRoute.jsx";
import Profile from "./landing_page/Profile.jsx";
import Notes from "./landing_page/study_materials/Notes.jsx";
import Pyq from "./landing_page/study_materials/Pyq.jsx";
import EventsPage from "./landing_page/events/EventsPage.jsx";
import EventDetailPage from "./landing_page/events/EventDetailPage.jsx";
import GalleryPage from "./landing_page/gallery/GalleryPage.jsx";
import AlbumDetailPage from "./landing_page/gallery/AlbumDetailPage.jsx";
import AlumniPage from "./landing_page/alumni/AlumniPage.jsx";
import AlumniDetailPage from "./landing_page/alumni/AlumniDetailPage.jsx";

const root = createRoot(document.getElementById("root"));

root.render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastContainer
          position="top-right"
          autoClose={3200}
          hideProgressBar={false}
          closeOnClick
          pauseOnHover
          theme="light"
        />
        <Routes>
          {/* ---------- PUBLIC ROUTES ---------- */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/activate" element={<ActivationPage />} />

          <Route element={<PortalLayout />}>
            <Route index element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/about" element={<About />} />
            <Route path="/study_materials" element={<ResultMain />} />
            <Route element={<PrivateRoute />}>
              <Route path="/notice" element={<NoticePage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:id" element={<EventDetailPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/gallery/album/:id" element={<AlbumDetailPage />} />
              <Route path="/topper" element={<MainTopper />} />
              <Route path="/alumni" element={<AlumniPage />} />
              <Route path="/alumni/:id" element={<AlumniDetailPage />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/syllabus/:branchName" element={<Syllabus />} />
              <Route path="/notes/:branchName/:semester" element={<Notes />} />
              <Route path="/pyq/:branchName/:semester" element={<Pyq />} />
            </Route>
          </Route>

          {/* ---------- FALLBACK ---------- */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>
);
