import api from "./api";

// POST /api/applications  (auth)
// body: { projectId, coverLetter?, proposedBudget? }
// -> 201 { success, message } | 400 | 404 project not found | 409 already applied
export async function applyToProject({ projectId, coverLetter, proposedBudget }) {
  const body = { projectId: Number(projectId) };
  // Optional fields are only sent when filled in (the backend stores null otherwise)
  if (coverLetter && coverLetter.trim()) body.coverLetter = coverLetter.trim();
  if (proposedBudget !== "" && proposedBudget !== undefined && proposedBudget !== null) {
    body.proposedBudget = Number(proposedBudget);
  }
  const { data } = await api.post("/applications", body);
  return data;
}

// GET /api/applications/project/:projectId  (auth, project owner only)
// -> 200 { success, applications: [{ id, projectId, freelancerId, freelancerName,
//          freelancerEmail, coverLetter, proposedBudget, status, createdAt }] }
// -> 403 when the logged-in user does not own the project
export async function listApplicationsForProject(projectId) {
  const { data } = await api.get(`/applications/project/${projectId}`);
  return data.applications || [];
}

// PATCH /api/applications/:applicationId/status  (auth, project owner only)
// body: { status: "ACCEPTED" | "REJECTED" }  -> 200 { success, message } | 400 | 403
export async function updateApplicationStatus(applicationId, status) {
  const { data } = await api.patch(`/applications/${applicationId}/status`, { status });
  return data;
}

// The backend has no "all my applications" endpoint, so for a client's
// overview we call the per-project endpoint for each project they own.
export async function listApplicationsForProjects(projects) {
  const results = await Promise.allSettled(
    projects.map((p) => listApplicationsForProject(p.id))
  );
  const applications = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled") {
      r.value.forEach((a) => applications.push({ ...a, projectTitle: projects[i].title }));
    }
  });
  const failed = results.filter((r) => r.status === "rejected").length;
  return { applications, failed };
}
