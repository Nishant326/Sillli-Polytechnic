import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import studentApi, { clearStudentToken } from "./config/axiosClient";
import Navbar from "./landing_page/NavBar";
import Footer from "./landing_page/Footer";
import axios from "axios";
import { API_URL } from "./config/api";

export default function PortalLayout() {
  const { pathname } = useLocation();
  const [student, setStudent] = useState(undefined);
  const [updates, setUpdates] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal, timeout: 12000 };
    const interceptor = studentApi.interceptors.response.use(undefined, (error) => {
      if (!controller.signal.aborted && error.response?.status === 401) {
        clearStudentToken();
        setStudent(null);
      }
      return Promise.reject(error);
    });
    studentApi.get("/auth/me", options)
      .then(({ data }) => setStudent(data.authenticated ? data.user : null))
      .catch(() => { if (!controller.signal.aborted) setStudent(null); });
    axios.get(API_URL + "/public/updates", options)
      .then(({ data }) => setUpdates(data))
      .catch(() => { if (!controller.signal.aborted) setUpdates({ error: true }); });
    return () => {
      controller.abort();
      studentApi.interceptors.response.eject(interceptor);
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-950">
      <Navbar student={student} latestNotice={updates?.notices?.[0]} />
      <main className="flex-1">
        <Outlet context={{ student, updates }} />
      </main>
      <Footer />
    </div>
  );
}
