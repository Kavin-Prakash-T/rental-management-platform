import { format, parseISO, isValid } from "date-fns";

export const KOLKATA_TIMEZONE = "Asia/Kolkata";

export const toValidDate = (date) => {
  if (!date) return null;
  if (date instanceof Date) return isValid(date) ? date : null;
  if (typeof date === "string") {
    const parsed = parseISO(date);
    if (isValid(parsed)) return parsed;
    const directDate = new Date(date);
    return isValid(directDate) ? directDate : null;
  }
  if (typeof date === "number") {
    const directDate = new Date(date);
    return isValid(directDate) ? directDate : null;
  }
  return null;
};

export const formatDate = (date, formatString = "dd MMM yyyy") => {
  const validDate = toValidDate(date);
  if (!validDate) return "N/A";
  return format(validDate, formatString);
};

export const formatDateTime = (date, formatString = "dd MMM yyyy, hh:mm a") => {
  const validDate = toValidDate(date);
  if (!validDate) return "N/A";
  return format(validDate, formatString);
};

export const formatDateKolkata = (date = new Date()) => {
  const validDate = toValidDate(date);
  if (!validDate) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: KOLKATA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(validDate);
};

export default formatDate;
