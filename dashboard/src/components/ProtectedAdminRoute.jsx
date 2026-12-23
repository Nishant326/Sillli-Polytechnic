import React from "react";
import { Navigate } from "react-router-dom";
import { motion } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function ProtectedAdminRoute({ children }) {
  const { admin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fafafa] text-neutral-950">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-950 text-white shadow-md">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <div className="h-1 w-32 overflow-hidden rounded-full bg-neutral-200">
            <motion.div
              className="h-full w-1/2 rounded-full bg-neutral-950"
              animate={{ x: ["-100%", "200%"] }}
              transition={{ repeat: Infinity, duration: 1.1, ease: "easeInOut" }}
            />
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
            Verifying Admin Session
          </p>
        </motion.div>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedAdminRoute;
