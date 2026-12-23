import { API_URL, SOCKET_URL, resolveMediaUrl } from "../config/api";

export const API_BASE_URL = API_URL;
export { API_URL, SOCKET_URL, resolveMediaUrl };

export const BRANCH_CODES = [
  { code: "CSE", name: "COMPUTER SCIENCE ENGINEERING" },
  { code: "ECE", name: "ELECTRONIC AND COMMUNICATION ENGINEERING" },
  { code: "EEE", name: "ELECTRICAL ENGINEERING" },
  { code: "ME", name: "MECHANICAL ENGINEERING" },
  { code: "CE", name: "CIVIL ENGINEERING" },
];

export const SYLLABUS_BRANCHES = [
  { value: "COMPUTER SCIENCE ENGINEERING", label: "Computer Science Engineering" },
  { value: "MECHANICAL ENGINEERING", label: "Mechanical Engineering" },
  { value: "ELECTRICAL ENGINEERING", label: "Electrical Engineering" },
  { value: "CIVIL ENGINEERING", label: "Civil Engineering" },
  {
    value: "ELECTRONICS AND COMMUNICATION ENGINEERING",
    label: "Electronics & Communication Engineering",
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

