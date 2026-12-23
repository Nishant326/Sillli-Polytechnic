import React, { useEffect, useState } from "react";
import axios from "../config/axiosClient";
import {
  Activity,
  CameraOff,
  Clock,
  Radio,
  RefreshCw,
  Server,
  Users,
  BarChart3,
  ShieldAlert,
} from "lucide-react";
import { API_BASE_URL } from "../lib/constants";
import { PageTransition, EmptyState } from "./ui/MotionPrimitives";

function MonitoringDashboard() {
  const [apiReachable, setApiReachable] = useState(null);
  const [studentCount, setStudentCount] = useState(null);
  const [checking, setChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState(null);

  const checkConnections = async () => {
    setChecking(true);
    try {
      await axios.get(`${API_BASE_URL}/`, { timeout: 4000 });
      setApiReachable(true);
    } catch {
      setApiReachable(false);
    }

    try {
      const res = await axios.get(`${API_BASE_URL}/api/students/count`, {
        timeout: 4000,
      });
      setStudentCount(
        typeof res.data?.count === "number" ? res.data.count : null
      );
    } catch {
      setStudentCount(null);
    }

    setLastChecked(new Date());
    setChecking(false);
  };

  useEffect(() => {
    checkConnections();
  }, []);

  const formatTimestamp = (date) => {
    if (!date) return "—";
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <PageTransition className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-neutral-500">
            AI / IoT Campus Telemetry
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-3xl">
            Student Monitoring Console
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Real-time occupancy monitoring panel connected to backend health
            checks. No simulated counts or camera streams are displayed.
          </p>
        </div>

        <button
          type="button"
          onClick={checkConnections}
          disabled={checking}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} />
          Re-check Stream Status
        </button>
      </div>

      {/* Top Telemetry Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
              Current Count
            </p>
            <Users className="h-4 w-4 text-neutral-400" />
          </div>
          <p className="mt-4 font-mono text-3xl font-semibold tracking-tight text-neutral-950">
            {studentCount !== null ? studentCount : "—"}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {studentCount !== null
              ? "Reported by /api/students/count"
              : "Awaiting live counter endpoint"}
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
              Camera Status
            </p>
            <CameraOff className="h-4 w-4 text-neutral-400" />
          </div>
          <p className="mt-4 font-mono text-lg font-semibold text-neutral-950">
            OFFLINE
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            No RTSP / WebRTC feed configured
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
              Socket.IO Stream
            </p>
            <Radio className="h-4 w-4 text-neutral-400" />
          </div>
          <p className="mt-4 font-mono text-lg font-semibold text-neutral-950">
            DISCONNECTED
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Server does not emit events yet
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-neutral-500">
              Last Checked
            </p>
            <Clock className="h-4 w-4 text-neutral-400" />
          </div>
          <p className="mt-4 font-mono text-lg font-semibold text-neutral-950">
            {formatTimestamp(lastChecked)}
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-neutral-500">
            <Server className="h-3 w-3" />
            API: {apiReachable === true ? "Reachable" : apiReachable === false ? "Offline" : "Checking"}
          </p>
        </div>
      </div>

      {/* Main Monitoring Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Live Camera Feed Frame */}
        <section className="lg:col-span-8 overflow-hidden rounded-2xl border border-neutral-900 bg-neutral-950 text-white">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-neutral-500" />
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-neutral-300">
                Primary Camera Feed
              </span>
            </div>
            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-neutral-400">
              NO SIGNAL
            </span>
          </div>

          <div className="relative flex aspect-[16/9] flex-col items-center justify-center bg-grid-dark p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-neutral-300">
              <CameraOff className="h-7 w-7" strokeWidth={1.5} />
            </div>
            <h3 className="mt-5 text-lg font-semibold tracking-tight text-white">
              Live Camera Stream Not Connected
            </h3>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-neutral-400">
              The current backend does not expose a live video stream or
              Socket.IO person-detection channel. Connect your IoT camera
              pipeline and emit events from the Node.js server to activate this
              viewport.
            </p>
          </div>
        </section>

        {/* Detection Activity */}
        <section className="lg:col-span-4 flex flex-col rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3.5">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-neutral-950">
                Recent Detections
              </h3>
              <p className="text-xs text-neutral-500">Real-time event log</p>
            </div>
            <Activity className="h-4 w-4 text-neutral-400" />
          </div>

          <div className="mt-5 flex-1">
            <EmptyState
              icon={ShieldAlert}
              title="No telemetry events"
              description="Detection entries will stream here automatically once Socket.IO events are enabled on the backend."
            />
          </div>
        </section>
      </div>

      {/* Daily Analytics Panel */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-neutral-950">
              Daily Monitoring Analytics
            </h3>
            <p className="text-xs text-neutral-500">
              Hourly occupancy trends and attendance correlations
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-neutral-500">
            Waiting for Backend Data
          </span>
        </div>

        <EmptyState
          icon={BarChart3}
          title="Analytics unavailable"
          description="No historical monitoring or attendance records were returned by the backend API. Add a monitoring history endpoint to populate charts here."
        />
      </section>
    </PageTransition>
  );
}

export default MonitoringDashboard;
