import React, { useEffect, useState } from "react";
import { Shield, UserPlus, Trash2, Loader2, LogOut } from "lucide-react";
import apiClient from "../../config/axiosClient";
import { useAuth } from "../../context/AuthContext";
import { ThemeSwitcher } from "../ui/ThemeSwitcher";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import {
  PageTransition,
  StatusBanner,
} from "../ui/MotionPrimitives";

function AdminSettings() {
  const { admin: currentAdmin, logout } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/admin-auth/admins");
      setAdmins(Array.isArray(res.data) ? res.data : []);
    } catch {
      setAdmins([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      await apiClient.post("/admin-auth/admins", { role: "teacher", ...form });
      setStatus({ type: "success", message: "Staff account created." });
      setForm({ name: "", email: "", password: "" });
      fetchAdmins();
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Failed to add staff account.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiClient.delete(`/admin-auth/admins/${deleteTarget.id}`);
      setStatus({ type: "success", message: "Staff account deleted." });
      setDeleteTarget(null);
      fetchAdmins();
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Could not delete staff account.",
      });
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">
            Admin Settings
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Manage teacher and administrator accounts, security, and visual theme preferences.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-800 hover:border-neutral-950"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>

      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      {/* Theme Preferences */}
      <section className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-neutral-950">
            Dashboard Visual Theme
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            Toggle between Premium Black & White and Modern Colourful across all admin pages.
          </p>
        </div>
        <ThemeSwitcher idPrefix="admin-settings" />
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-neutral-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Add staff account
              </h3>
              <p className="text-xs text-neutral-500">Minimum 6-character password</p>
            </div>
          </div>

          <form onSubmit={handleAddAdmin} className="space-y-3.5">
            <label className="block text-sm">Account type
              <select className="mt-1 w-full rounded-xl border p-3" value={form.role || "teacher"}
                onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="teacher">Teacher · All classes, attendance and marks</option>
                <option value="admin">Administrator · Full access</option>
              </select>
            </label>
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min 6 chars) *"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              Create account
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-neutral-200 bg-white overflow-hidden">
          <div className="flex items-center gap-2.5 border-b border-neutral-200 p-5">
            <Shield className="h-4 w-4 text-neutral-950" />
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Staff accounts ({admins.length})
              </h3>
              <p className="text-xs text-neutral-500">
                Signed in as {currentAdmin?.email}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2].map((i) => (
                  <div key={i} className="h-12 rounded-xl skeleton-shimmer" />
                ))}
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70 font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-500">
                    <th className="px-5 py-3 font-medium">Staff</th>
                    <th className="px-5 py-3 font-medium">Role</th>
                    <th className="px-5 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {admins.map((a) => (
                    <tr key={a.id} className="hover:bg-neutral-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-neutral-950">{a.name}</p>
                        <p className="text-xs text-neutral-500">{a.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-neutral-950 px-2.5 py-0.5 font-mono text-[10px] uppercase text-white">
                          {a.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {Number(a.id) !== Number(currentAdmin?.id) ? (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(a)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-950 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <span className="font-mono text-[10px] uppercase text-neutral-400">
                            You
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete staff account?"
        description={`Remove "${deleteTarget?.email}" from staff?`}
        confirmLabel="Delete account"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageTransition>
  );
}

export default AdminSettings;
