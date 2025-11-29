import { useSelector } from "react-redux";

const startYear = new Date().getFullYear() - 80;
const endYear = new Date().getFullYear() - 18;

export const getYearOptions = () =>
  Array.from({ length: endYear - startYear + 1 }, (_, i) =>
    String(endYear - i)
  );

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function getDetailedJoinDuration(isoDate) {
  if (!isoDate) return "null"; // if null, undefined, empty string

  const createdDate = new Date(isoDate);

  // If isoDate is invalid → return null instead of crashing
  if (isNaN(createdDate.getTime())) return "null";

  const now = new Date();

  let years = now.getFullYear() - createdDate.getFullYear();
  let months = now.getMonth() - createdDate.getMonth();
  let days = now.getDate() - createdDate.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  let result = "";
  if (years > 0) result += `${years} yr${years > 1 ? "s" : ""}`;
  if (months > 0)
    result += `${result ? ", " : ""}${months} month${months > 1 ? "s" : ""}`;
  if (days > 0)
    result += `${result ? " and " : ""}${days} day${days > 1 ? "s" : ""}`;

  return result || "Today";
}



