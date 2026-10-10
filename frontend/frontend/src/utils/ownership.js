import { ROLES } from "./constants";

// ids can arrive as numbers (login/JWT) or strings; compare safely
export const isOwner = (project, user) =>
  Boolean(project && user) && Number(project.clientId) === Number(user.id);

export const hasRole = (user, role) =>
  String(user?.role || "").toUpperCase() === role;

export const isClient = (user) => hasRole(user, ROLES.CLIENT);
export const isFreelancer = (user) => hasRole(user, ROLES.FREELANCER);
