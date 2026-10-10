import api from "./api";

// POST /api/auth/register  body: { name, email, password, role }
// -> 201 { success, message }   | 400 | 409 (email exists) | 500
export async function register({ name, email, password, role }) {
  const { data } = await api.post("/auth/register", { name, email, password, role });
  return data;
}

// POST /api/auth/login  body: { email, password }
// -> 200 { success, message, token, user: { id, name, email, role } } | 400 | 401 | 500
export async function login({ email, password }) {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}
