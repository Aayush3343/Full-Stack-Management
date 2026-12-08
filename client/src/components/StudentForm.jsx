import { useEffect, useState } from "react";
import {
  ACADEMIC_YEARS,
  DEPARTMENTS,
  INITIAL_FORM_VALUES,
  validateStudentForm,
} from "../utils/validation";

function StudentForm({ editingStudent, isSubmitting, onSaveStudent, onCancelEdit }) {
  const [values, setValues] = useState(INITIAL_FORM_VALUES);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [touched, setTouched] = useState({});

  const isEditing = Boolean(editingStudent);

  useEffect(() => {
    if (editingStudent) {
      setValues({
        full_name: editingStudent.full_name || "",
        roll_number: editingStudent.roll_number || "",
        email: editingStudent.email || "",
        phone: editingStudent.phone || "",
        department: editingStudent.department || "CSE",
        academic_year: editingStudent.academic_year || "2nd Year",
        cgpa: editingStudent.cgpa ?? "",
      });
    } else {
      setValues(INITIAL_FORM_VALUES);
    }
    setErrors({});
    setServerError("");
    setTouched({});
  }, [editingStudent]);

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    setServerError("");

    if (touched[name] || errors[name]) {
      const result = validateStudentForm(nextValues);
      setErrors((prev) => ({ ...prev, [name]: result.errors[name] }));
    }
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const result = validateStudentForm(values);
    setErrors((prev) => ({ ...prev, [name]: result.errors[name] }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const result = validateStudentForm(values);
    if (!result.isValid) {
      setErrors(result.errors);
      setTouched({
        full_name: true,
        roll_number: true,
        email: true,
        phone: true,
        department: true,
        academic_year: true,
        cgpa: true,
      });
      return;
    }

    try {
      await onSaveStudent(result.normalized);
      if (!isEditing) {
        setValues(INITIAL_FORM_VALUES);
        setErrors({});
        setTouched({});
      }
    } catch (error) {
      if (error.fieldErrors) {
        setErrors(error.fieldErrors);
      }
      setServerError(error.message || "Failed to save student record.");
    }
  }

  function handleReset() {
    if (isEditing) {
      onCancelEdit();
      return;
    }
    setValues(INITIAL_FORM_VALUES);
    setErrors({});
    setServerError("");
    setTouched({});
  }

  return (
    <section className="panel form-panel" aria-labelledby="form-heading">
      <div className="panel-header">
        <div>
          <span className="panel-kicker">{isEditing ? "Edit Record" : "Create Record"}</span>
          <h2 id="form-heading">
            {isEditing ? "Update Student" : "Register Student"}
          </h2>
        </div>
        {isEditing && (
          <span className="editing-badge">ID #{editingStudent.id}</span>
        )}
      </div>

      {serverError && (
        <div className="toast-banner error" role="alert">
          {serverError}
        </div>
      )}

      <form className="student-form" onSubmit={handleSubmit} noValidate>
        <div className={`form-field ${errors.full_name ? "has-error" : ""}`}>
          <label htmlFor="full_name">Full Name *</label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            placeholder="e.g. Aayush Sharma"
            value={values.full_name}
            onChange={handleChange}
            onBlur={handleBlur}
            required
          />
          {errors.full_name && <span className="error-text">{errors.full_name}</span>}
        </div>

        <div className="form-row">
          <div className={`form-field ${errors.roll_number ? "has-error" : ""}`}>
            <label htmlFor="roll_number">Roll Number *</label>
            <input
              id="roll_number"
              name="roll_number"
              type="text"
              placeholder="e.g. CS2025-33"
              value={values.roll_number}
              onChange={handleChange}
              onBlur={handleBlur}
              required
            />
            {errors.roll_number && <span className="error-text">{errors.roll_number}</span>}
          </div>

          <div className={`form-field ${errors.phone ? "has-error" : ""}`}>
            <label htmlFor="phone">Phone (10 digits) *</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="e.g. 9876543210"
              value={values.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              required
            />
            {errors.phone && <span className="error-text">{errors.phone}</span>}
          </div>
        </div>

        <div className={`form-field ${errors.email ? "has-error" : ""}`}>
          <label htmlFor="email">Email Address *</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="e.g. student@college.edu"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            required
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="form-row three-col">
          <div className={`form-field ${errors.department ? "has-error" : ""}`}>
            <label htmlFor="department">Department *</label>
            <select
              id="department"
              name="department"
              value={values.department}
              onChange={handleChange}
              onBlur={handleBlur}
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && <span className="error-text">{errors.department}</span>}
          </div>

          <div className={`form-field ${errors.academic_year ? "has-error" : ""}`}>
            <label htmlFor="academic_year">Year *</label>
            <select
              id="academic_year"
              name="academic_year"
              value={values.academic_year}
              onChange={handleChange}
              onBlur={handleBlur}
            >
              {ACADEMIC_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            {errors.academic_year && <span className="error-text">{errors.academic_year}</span>}
          </div>

          <div className={`form-field ${errors.cgpa ? "has-error" : ""}`}>
            <label htmlFor="cgpa">CGPA (0–10)</label>
            <input
              id="cgpa"
              name="cgpa"
              type="number"
              step="0.01"
              min="0"
              max="10"
              placeholder="e.g. 9.28"
              value={values.cgpa}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            {errors.cgpa && <span className="error-text">{errors.cgpa}</span>}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Register Student"}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={isSubmitting}
          >
            {isEditing ? "Cancel" : "Clear"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default StudentForm;
