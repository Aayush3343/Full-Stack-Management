export const DEPARTMENTS = ["CSE", "IT", "ECE", "AI & DS", "ME", "CE"];

export const ACADEMIC_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

export const INITIAL_FORM_VALUES = {
  full_name: "",
  roll_number: "",
  email: "",
  phone: "",
  department: "CSE",
  academic_year: "2nd Year",
  cgpa: "",
};

export function validateStudentForm(values) {
  const errors = {};

  const full_name = values.full_name.trim();
  const roll_number = values.roll_number.trim().toUpperCase();
  const email = values.email.trim().toLowerCase();
  const phone = values.phone.replace(/\D/g, "");
  const cgpaRaw = String(values.cgpa ?? "").trim();

  if (full_name.length < 2) {
    errors.full_name = "Full name must be at least 2 characters.";
  }

  if (!roll_number || !/^[A-Z0-9-]{3,20}$/.test(roll_number)) {
    errors.roll_number = "Use 3–20 alphanumeric characters or hyphens (e.g. CS2025-01).";
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (phone.length !== 10) {
    errors.phone = "Enter a valid 10-digit phone number.";
  }

  if (!DEPARTMENTS.includes(values.department)) {
    errors.department = "Select a valid department.";
  }

  if (!ACADEMIC_YEARS.includes(values.academic_year)) {
    errors.academic_year = "Select a valid academic year.";
  }

  let cgpa = null;
  if (cgpaRaw !== "") {
    const parsed = Number(cgpaRaw);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 10) {
      errors.cgpa = "CGPA must be between 0.00 and 10.00.";
    } else {
      cgpa = Number(parsed.toFixed(2));
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      full_name,
      roll_number,
      email,
      phone,
      department: values.department,
      academic_year: values.academic_year,
      cgpa,
    },
  };
}

export function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
