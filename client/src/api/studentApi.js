const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.fieldErrors = payload.errors || null;
    throw error;
  }

  return payload;
}

export function checkHealth() {
  return request("/api/health");
}

export function fetchStudents({ search = "", department = "ALL", year = "ALL" } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (department !== "ALL") params.set("department", department);
  if (year !== "ALL") params.set("year", year);

  const queryString = params.toString();
  return request(`/api/students${queryString ? `?${queryString}` : ""}`);
}

export function registerStudent(studentData) {
  return request("/api/students", {
    method: "POST",
    body: JSON.stringify(studentData),
  });
}

export function updateStudent(id, studentData) {
  return request(`/api/students/${id}`, {
    method: "PUT",
    body: JSON.stringify(studentData),
  });
}

export function deleteStudent(id) {
  return request(`/api/students/${id}`, {
    method: "DELETE",
  });
}
