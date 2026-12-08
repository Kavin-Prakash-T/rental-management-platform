import api from "./api.js";

export const NOTIFICATION_TYPE_OPTIONS = [
  { value: "booking_confirmation", label: "Booking Confirmation" },
  { value: "equipment_issued", label: "Equipment Issuance" },
  { value: "invoice_generated", label: "Invoice Email" },
  { value: "payment_receipt", label: "Payment Receipt" },
  { value: "upcoming_return_reminder", label: "Return Reminder" },
  { value: "overdue_rental_reminder", label: "Overdue Reminder" },
  { value: "rental_completed", label: "Booking Completion" },
];

export const NOTIFICATION_STATUS_OPTIONS = [
  { value: "sent", label: "Sent" },
  { value: "failed", label: "Failed" },
  { value: "skipped", label: "Skipped" },
];

const TYPE_LABEL_MAP = Object.fromEntries(
  NOTIFICATION_TYPE_OPTIONS.map((opt) => [opt.value, opt.label])
);

export const getNotificationTypeLabel = (type) => {
  if (!type) return "Notification";
  return (
    TYPE_LABEL_MAP[type] ||
    String(type)
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
  );
};

export const getNotificationLogs = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== "" && v !== null && v !== undefined
    )
  );
  const response = await api.get("/notifications", { params: cleanParams });
  return response.data;
};

export const getNotificationById = async (id) => {
  const response = await api.get(`/notifications/${id}`);
  return response.data;
};

export const retryNotification = async (id) => {
  const response = await api.post(`/notifications/${id}/retry`);
  return response.data;
};

export const sendReturnReminder = async (bookingId) => {
  const response = await api.post(`/notifications/remind/${bookingId}`);
  return response.data;
};

export const getEntityNotificationLogs = async ({
  entityIds = [],
  recipientEmail = "",
  limit = 100,
} = {}) => {
  const cleanIds = entityIds.filter(Boolean).map((id) => String(id));
  const cleanEmail = (recipientEmail || "").trim().toLowerCase();

  if (cleanIds.length === 0 && !cleanEmail) {
    return [];
  }

  if (cleanIds.length === 0) {
    const res = await getNotificationLogs({ recipientEmail: cleanEmail, limit });
    return res?.data?.logs || [];
  }

  const requests = cleanEmail
    ? [
        getNotificationLogs({ recipientEmail: cleanEmail, limit }),
        getNotificationLogs({ recipientEmail: "invalid-email", limit: 50 }),
      ]
    : [getNotificationLogs({ limit })];

  const responses = await Promise.all(requests);
  const idSet = new Set(cleanIds);
  const byId = new Map();

  for (const res of responses) {
    for (const log of res?.data?.logs || []) {
      if (idSet.has(String(log.relatedEntity?.entityId))) {
        byId.set(log._id, log);
      }
    }
  }

  return Array.from(byId.values()).sort(
    (a, b) =>
      new Date(b.lastAttemptAt || b.createdAt) -
      new Date(a.lastAttemptAt || a.createdAt)
  );
};

export default {
  getNotificationLogs,
  getNotificationById,
  retryNotification,
  sendReturnReminder,
  getEntityNotificationLogs,
  getNotificationTypeLabel,
};
