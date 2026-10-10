import api from "./api";

// GET /api/profile  (auth)
// -> 200 { success, user: { id, name, email, role, createdAt } } | 404 | 500
export async function getProfile() {
  const { data } = await api.get("/profile");
  return data.user;
}
