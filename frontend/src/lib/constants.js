import { API_URL, SOCKET_URL, resolveMediaUrl } from "../config/api";

export const API_BASE_URL = API_URL;
export { API_URL, SOCKET_URL, resolveMediaUrl };

export const BRANCH_CODES = [
  { code: "CSE", name: "Computer Science Engineering", short: "CSE" },
  { code: "ECE", name: "Electronics & Communication Engineering", short: "ECE" },
  { code: "EEE", name: "Electrical Engineering", short: "EEE" },
  { code: "ME", name: "Mechanical Engineering", short: "ME" },
  { code: "CE", name: "Civil Engineering", short: "CE" },
];

export const SYLLABUS_BRANCHES = [
  {
    code: "CSE",
    slug: "COMPUTER SCIENCE ENGINEERING",
    name: "Computer Science Engineering",
    description: "Software systems, algorithms, networking, and modern computing foundations.",
    semesters: "6 Semesters",
  },
  {
    code: "EE",
    slug: "ELECTRICAL ENGINEERING",
    name: "Electrical Engineering",
    description: "Power generation, circuits, control systems, and electrical machines.",
    semesters: "6 Semesters",
  },
  {
    code: "CE",
    slug: "CIVIL ENGINEERING",
    name: "Civil Engineering",
    description: "Structural engineering, surveying, construction materials, and infrastructure.",
    semesters: "6 Semesters",
  },
  {
    code: "ECE",
    slug: "ELECTRONICS AND COMMUNICATION ENGINEERING",
    name: "Electronics & Communication",
    description: "Digital electronics, embedded hardware, signal processing, and telecom.",
    semesters: "6 Semesters",
  },
  {
    code: "ME",
    slug: "MECHANICAL ENGINEERING",
    name: "Mechanical Engineering",
    description: "Thermodynamics, manufacturing processes, CAD design, and robotics.",
    semesters: "6 Semesters",
  },
];

export const formatDate = (isoString) => {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const deriveNoticeCategory = (title = "") => {
  const t = title.toLowerCase();
  if (t.includes("exam") || t.includes("schedule") || t.includes("routine")) {
    return "Examination";
  }
  if (
    t.includes("holiday") ||
    t.includes("closed") ||
    t.includes("vacation") ||
    t.includes("jayanti") ||
    t.includes("puja")
  ) {
    return "Holiday";
  }
  if (t.includes("result") || t.includes("marks")) {
    return "Results";
  }
  if (
    t.includes("scholarship") ||
    t.includes("form") ||
    t.includes("admission")
  ) {
    return "Administration";
  }
  return "General";
};

export const EVENT_CATEGORIES = [
  "Annual Fest",
  "Technical",
  "Cultural",
  "Sports",
  "Workshop",
  "Seminar",
  "Hackathon",
  "Competition",
  "Annual Function",
  "Other",
];

export const EVENT_STATUSES = ["Upcoming", "Ongoing", "Completed"];

export const GALLERY_CATEGORIES = [
  "Annual Fest",
  "Technical Fest",
  "Cultural Events",
  "Sports Events",
  "Workshops",
  "College Celebrations",
  "Farewell",
  "Freshers",
  "Other College Activities",
];

export const ACADEMIC_YEARS = [
  "2025-26",
  "2024-25",
  "2023-24",
  "2022-23",
  "2021-22",
];

