export const API_BASE_URL = "http://localhost:3000";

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
