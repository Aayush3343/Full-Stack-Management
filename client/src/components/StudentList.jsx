import StudentCard from "./StudentCard";

function StudentList({
  students,
  editingId,
  isLoading,
  loadError,
  hasActiveFilters,
  onEdit,
  onDelete,
  onResetFilters,
  onRetry,
}) {
  if (isLoading) {
    return (
      <div className="empty-state">
        <h3>Loading students from MySQL...</h3>
        <p>Fetching records from the Express REST API.</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="empty-state error-state">
        <h3>Unable to reach the backend API</h3>
        <p>{loadError}</p>
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Retry Connection
        </button>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="empty-state">
        <h3>{hasActiveFilters ? "No matching students found" : "No students in database"}</h3>
        <p>
          {hasActiveFilters
            ? "Try adjusting your search keyword or department/year filters."
            : "Use the registration form to add the first student to MySQL."}
        </p>
        {hasActiveFilters && (
          <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
            Clear Search &amp; Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="student-grid">
      {students.map((student) => (
        <StudentCard
          key={student.id}
          student={student}
          isEditing={student.id === editingId}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default StudentList;
