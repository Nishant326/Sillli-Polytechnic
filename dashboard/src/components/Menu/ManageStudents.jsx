import React, { useEffect, useState, useMemo } from "react";
import {
  Users,
  UserPlus,
  Search,
  Trash2,
  RefreshCw,
  Loader2,
  CheckCircle2,
  Clock,
} from "lucide-react";
import apiClient from "../../config/axiosClient";
import { BRANCH_CODES, formatDate } from "../../lib/constants";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import {
  PageTransition,
  StatusBanner,
  EmptyState,
} from "../ui/MotionPrimitives";

function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [query, setQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("All");

  const [form, setForm] = useState({
    name: "",
    roll_no: "",
    email: "",
    dob: "",
    branch: "CSE",
    semester: "1",
  });

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/admin/students");
      setStudents(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Could not load student records.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await apiClient.post("/admin/students", form);
      setStatus({
        type: "success",
        message: res.data?.message || "Student record added.",
      });
      setForm({
        name: "",
        roll_no: "",
        email: "",
        dob: "",
        branch: form.branch,
        semester: form.semester,
      });
      fetchStudents();
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Failed to add student.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiClient.delete(`/admin/students/${deleteTarget.id}`);
      setStatus({ type: "success", message: "Student record deleted." });
      setDeleteTarget(null);
      fetchStudents();
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Delete failed.",
      });
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const mBranch = branchFilter === "All" || s.branch === branchFilter;
      const mQ =
        !q ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.roll_no || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q);
      return mBranch && mQ;
    });
  }, [students, query, branchFilter]);

  return (
    <PageTransition className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">
          Student Management
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          Register students so they can activate their portal account using Roll Number, Email, and Date of Birth.
        </p>
      </div>

      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-4 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-neutral-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Add Student Record
              </h3>
              <p className="text-xs text-neutral-500">Ready for portal activation</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <input
              type="text"
              required
              placeholder="Student Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
            />
            <input
              type="text"
              required
              placeholder="Roll Number (e.g. 210505) *"
              value={form.roll_no}
              onChange={(e) => setForm({ ...form, roll_no: e.target.value })}
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
            />
            <input
              type="email"
              required
              placeholder="Registered Email *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
            />
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Date of Birth *
              </label>
              <input
                type="date"
                required
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              >
                {BRANCH_CODES.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.code}
                  </option>
                ))}
              </select>
              <select
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              >
                {[1, 2, 3, 4, 5, 6].map((s) => (
                  <option key={s} value={String(s)}>
                    Sem {s}
                  </option>
                ))}
              </select>
            </div>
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
              Add Student
            </button>
          </form>
        </section>

        <section className="lg:col-span-8 flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-neutral-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Registered Students ({filtered.length})
              </h3>
              <p className="text-xs text-neutral-500">Live records from MySQL</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search roll / email..."
                  className="h-9 w-40 rounded-xl border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-xs outline-none"
                />
              </div>
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="h-9 rounded-xl border border-neutral-200 bg-neutral-50 px-2.5 text-xs outline-none"
              >
                <option value="All">All</option>
                {BRANCH_CODES.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.code}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={fetchStudents}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 hover:border-neutral-950"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-x-auto">
            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 rounded-xl skeleton-shimmer" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Users}
                  title="No students found"
                  description="Add a student record using the form so they can activate their portal login."
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70 font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-500">
                    <th className="px-5 py-3 font-medium">Student</th>
                    <th className="px-5 py-3 font-medium">Roll / Branch</th>
                    <th className="px-5 py-3 font-medium">DOB</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-neutral-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-neutral-950">{s.name}</p>
                        <p className="text-xs text-neutral-500">{s.email}</p>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-neutral-600">
                        {s.roll_no} · {s.branch} S{s.semester}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-neutral-500 whitespace-nowrap">
                        {formatDate(s.dob)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase">
                          {s.is_activated ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Active
                            </>
                          ) : (
                            <>
                              <Clock className="h-3 w-3" /> Pending
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 hover:bg-neutral-950 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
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
        title="Delete student record?"
        description={`Remove "${deleteTarget?.name}" (${deleteTarget?.roll_no}) permanently?`}
        confirmLabel="Delete Student"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageTransition>
  );
}

export default ManageStudents;
