import { useCallback, useState } from "react";

// The backend has no endpoint that lists a freelancer's own applications.
// To avoid showing an "Apply" button again right after applying, we remember
// project ids the user applied to on this browser. It is only a UI hint:
// the backend still enforces duplicates (409 "You already applied...").
const key = (userId) => `skillconnect_applied_${userId}`;

function read(userId) {
  try {
    return JSON.parse(localStorage.getItem(key(userId))) || [];
  } catch {
    return [];
  }
}

export function useAppliedProjects(userId) {
  const [ids, setIds] = useState(() => read(userId));

  const markApplied = useCallback(
    (projectId) => {
      setIds((current) => {
        if (current.includes(projectId)) return current;
        const next = [...current, projectId];
        localStorage.setItem(key(userId), JSON.stringify(next));
        return next;
      });
    },
    [userId]
  );

  return { hasApplied: (projectId) => ids.includes(projectId), markApplied };
}
