import { titleCase } from "../utils/format";

const TONES = {
  OPEN: "green",
  ACCEPTED: "green",
  REJECTED: "red",
  CLOSED: "gray",
  PENDING: "amber",
};

export default function StatusBadge({ status }) {
  const value = String(status || "UNKNOWN").toUpperCase();
  const tone = TONES[value] || "blue";
  return <span className={`badge badge-${tone}`}>{titleCase(value.replace(/_/g, " "))}</span>;
}
