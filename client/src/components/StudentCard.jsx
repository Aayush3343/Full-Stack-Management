import { useState } from "react";
import { getInitials } from "../utils/validation";

function StudentCard({ student, isEditing, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      await onDelete(student.id);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <article className={`student-card ${isEditing ? "is-editing" : ""}`}>
      <div className="student-card-top">
        <div className="student-identity">
          <div className="student-avatar" aria-hidden="true">
            {getInitials(student.full_name)}
          </div>
          <div>
            <h3>{student.full_name}</h3>
            <span className="roll-badge">{student.roll_number}</span>
          </div>
        </div>

        {student.cgpa !== null && student.cgpa !== undefined && (
          <span className="cgpa-pill">CGPA: {Number(student.cgpa).toFixed(2)}</span>
        )}
      </div>

      <dl className="student-meta">
        <div>
          <dt>Department</dt>
          <dd>{student.department}</dd>
        </div>
        <div>
          <dt>Year</dt>
          <dd>{student.academic_year}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd className="truncate" title={student.email}>
            {student.email}
          </dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{student.phone}</dd>
        </div>
      </dl>

      <div className="student-card-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setConfirmDelete(false);
            onEdit(student);
          }}
        >
          Edit
        </button>

        {!confirmDelete ? (
          <button
            type="button"
            className="btn btn-danger-ghost btn-sm"
            onClick={() => setConfirmDelete(true)}
          >
            Delete
          </button>
        ) : (
          <div className="confirm-group">
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? "Deleting..." : "Confirm Delete"}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={isDeleting}
              onClick={() => setConfirmDelete(false)}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default StudentCard;
