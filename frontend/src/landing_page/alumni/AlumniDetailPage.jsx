import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "../../config/axiosClient";
import {
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  ExternalLink,
  MapPin,
  Users,
} from "lucide-react";
import { API_BASE_URL, resolveMediaUrl } from "../../lib/constants";
import {
  PageTransition,
  SkeletonCard,
  EmptyState,
} from "../../components/ui/MotionPrimitives";

function AlumniDetailPage() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    axios
      .get(`${API_BASE_URL}/alumni/${id}`)
      .then((res) => setProfile(res.data))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <SkeletonCard />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={Users}
          title="Alumni profile not found"
          description="This profile may not be available or has been removed."
          action={
            <Link
              to="/alumni"
              className="rounded-full bg-neutral-950 px-5 py-2 text-sm font-medium text-white"
            >
              Back to Alumni
            </Link>
          }
        />
      </div>
    );
  }

  const initials = (profile.name || "A")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <PageTransition className="min-h-[75vh] bg-[#fafafa] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        <Link
          to="/alumni"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Alumni Directory
        </Link>

        <section className="rounded-3xl border border-neutral-900 bg-neutral-950 p-8 text-white bg-grid-dark">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white text-2xl font-semibold text-neutral-950">
              {profile.photo_path ? (
                <img
                  src={resolveMediaUrl(profile.photo_path)}
                  alt={profile.name}
                  className="h-full w-full object-cover object-top grayscale"
                />
              ) : (
                initials
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-400">
                {profile.branch} · Class of {profile.graduation_year}
              </p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                {profile.name}
              </h1>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-neutral-300">
                {profile.job_role && (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4" />
                    {profile.job_role}
                  </span>
                )}
                {profile.company && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-4 w-4" />
                    {profile.company}
                  </span>
                )}
                {profile.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {profile.location}
                  </span>
                )}
              </div>
            </div>

            {profile.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-neutral-950"
              >
                Connect
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-neutral-200 bg-white p-7">
            <h2 className="text-base font-semibold text-neutral-950">
              Professional Introduction
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-600">
              {profile.bio || "No biography added yet."}
            </p>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-7">
            <h2 className="inline-flex items-center gap-2 text-base font-semibold text-neutral-950">
              <Award className="h-4 w-4" />
              Achievements & Highlights
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-neutral-600">
              {profile.achievements || "No career highlights listed yet."}
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

export default AlumniDetailPage;
