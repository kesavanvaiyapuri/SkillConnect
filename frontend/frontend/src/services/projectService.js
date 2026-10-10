import api from "./api";

// GET /api/projects  (auth)
// -> 200 { success, projects: [{ id, clientId, title, description, budget, status, createdAt }] }
export async function listProjects() {
  const { data } = await api.get("/projects");
  return data.projects || [];
}

// GET /api/projects/:id  (auth)
// -> 200 { success, project } | 400 invalid id | 404 not found
export async function getProject(id) {
  const { data } = await api.get(`/projects/${id}`);
  return data.project;
}

// POST /api/projects  (auth)  body: { title, description, budget }
// -> 201 { success, message } | 400 (missing fields / negative budget)
export async function createProject({ title, description, budget }) {
  const { data } = await api.post("/projects", {
    title,
    description,
    budget: Number(budget),
  });
  return data;
}
