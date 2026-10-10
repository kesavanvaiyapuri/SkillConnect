// Roles: authRoutes.js defaults a new user to "FREELANCER"; projects/applications
// routes are written from the "client" point of view. If your users table uses
// a different value for the client role, change it here (single place).
export const ROLES = {
  CLIENT: "CLIENT",
  FREELANCER: "FREELANCER",
};

export const PROJECT_OPEN_STATUS = "OPEN"; // applicationRoutes.js requires status === "OPEN"

export const APPLICATION_STATUS = {
  ACCEPTED: "ACCEPTED",
  REJECTED: "REJECTED",
};
