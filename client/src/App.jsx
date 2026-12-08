import { useCallback, useEffect, useMemo, useState } from "react";
import {
  checkHealth,
  deleteStudent,
  fetchStudents,
  registerStudent,
  updateStudent,
} from "./api/studentApi";
import Header from "./components/Header";
import SearchFilterBar from "./components/SearchFilterBar";
import StudentForm from "./components/StudentForm";
import StudentList from "./components/StudentList";

function App() {
  const [students, setStudents] = useState([]);
  const [dbStatus, setDbStatus] = useState("checking");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [editingStudent, setEditingStudent] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [statusMessage, setStatusMessage] = useState(null);

  const loadDirectory = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const [healthRes, listRes] = await Promise.all([
        checkHealth(),
        fetchStudents({
          search: searchQuery,
          department: departmentFilter,
          year: yearFilter,
        }),
      ]);
      setDbStatus(healthRes.database === "connected" ? "connected" : "offline");
      setStudents(listRes.data || []);
    } catch (error) {
      setDbStatus("offline");
      setLoadError(
        error.message || "Ensure the Express backend and MySQL server are running."
      );
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, departmentFilter, yearFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDirectory();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadDirectory]);

  useEffect(() => {
    if (!statusMessage) return undefined;
    const timer = setTimeout(() => setStatusMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  const averageCgpa = useMemo(() => {
    const withCgpa = students.filter(
      (s) => s.cgpa !== null && s.cgpa !== undefined && !Number.isNaN(Number(s.cgpa))
    );
    if (withCgpa.length === 0) return "—";
    const total = withCgpa.reduce((acc, s) => acc + Number(s.cgpa), 0);
    return (total / withCgpa.length).toFixed(2);
  }, [students]);

  const hasActiveFilters =
    searchQuery.trim() !== "" || departmentFilter !== "ALL" || yearFilter !== "ALL";

  async function handleSaveStudent(studentPayload) {
    setIsSubmitting(true);
    try {
      if (editingStudent) {
        const res = await updateStudent(editingStudent.id, studentPayload);
        setStatusMessage({
          type: "success",
          text: `Updated ${res.data.full_name} (${res.data.roll_number}) in MySQL.`,
        });
        setEditingStudent(null);
      } else {
        const res = await registerStudent(studentPayload);
        setStatusMessage({
          type: "success",
          text: `Registered ${res.data.full_name} (${res.data.roll_number}) in MySQL.`,
        });
      }
      await loadDirectory();
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleEditStudent(student) {
    setEditingStudent(student);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDeleteStudent(studentId) {
    const target = students.find((s) => s.id === studentId);
    await deleteStudent(studentId);
    if (editingStudent?.id === studentId) {
      setEditingStudent(null);
    }
    setStatusMessage({
      type: "info",
      text: target
        ? `Removed ${target.full_name} (${target.roll_number}) from MySQL.`
        : "Student deleted from MySQL.",
    });
    await loadDirectory();
  }

  function handleResetFilters() {
    setSearchQuery("");
    setDepartmentFilter("ALL");
    setYearFilter("ALL");
  }

  return (
    <div className="app-shell">
      <Header
        totalCount={students.length}
        averageCgpa={averageCgpa}
        dbStatus={dbStatus}
      />

      <main className="container main-layout">
        <aside className="sidebar-col">
          <StudentForm
            editingStudent={editingStudent}
            isSubmitting={isSubmitting}
            onSaveStudent={handleSaveStudent}
            onCancelEdit={() => setEditingStudent(null)}
          />
        </aside>

        <section className="directory-col" aria-labelledby="directory-heading">
          <div className="panel directory-panel">
            <div className="panel-header">
              <div>
                <span className="panel-kicker">Live MySQL Records</span>
                <h2 id="directory-heading">Student Directory</h2>
              </div>
              <span className="count-badge">{students.length} records</span>
            </div>

            {statusMessage && (
              <div className={`toast-banner ${statusMessage.type}`} role="status">
                {statusMessage.text}
              </div>
            )}

            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              departmentFilter={departmentFilter}
              onDepartmentChange={setDepartmentFilter}
              yearFilter={yearFilter}
              onYearChange={setYearFilter}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
            />

            <StudentList
              students={students}
              editingId={editingStudent?.id ?? null}
              isLoading={isLoading}
              loadError={loadError}
              hasActiveFilters={hasActiveFilters}
              onEdit={handleEditStudent}
              onDelete={handleDeleteStudent}
              onResetFilters={handleResetFilters}
              onRetry={loadDirectory}
            />
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
