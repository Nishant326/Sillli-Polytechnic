import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "motion/react";
import { GraduationCap } from "lucide-react";
import { API_BASE_URL } from "./lib/constants";

const PrivateRoute = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;
    axios
      .get(`${API_BASE_URL}/auth/me`, {
        withCredentials: true,
      })
      .then(() => {
        if (!active) return;
        setAuthenticated(true);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setAuthenticated(false);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white text-neutral-950">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-5"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-950 text-white shadow-lg">
            <GraduationCap className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="h-1 w-32 overflow-hidden rounded-full bg-neutral-200">
              <motion.div
                className="h-full w-1/2 rounded-full bg-neutral-950"
                animate={{ x: ["-100%", "200%"] }}
                transition={{
                  repeat: Infinity,
                  duration: 1.1,
                  ease: "easeInOut",
                }}
              />
            </div>
            <span className="text-xs font-medium tracking-[0.14em] uppercase text-neutral-500">
              Verifying Session
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;
