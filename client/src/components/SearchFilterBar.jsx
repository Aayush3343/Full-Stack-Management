import { ACADEMIC_YEARS, DEPARTMENTS } from "../utils/validation";

function SearchFilterBar({
  searchQuery,
  onSearchChange,
  departmentFilter,
  onDepartmentChange,
  yearFilter,
  onYearChange,
  hasActiveFilters,
  onResetFilters,
}) {
  return (
    <div className="search-filter-bar" role="search" aria-label="Search and filter students">
      <div className="search-input-wrap">
        <svg
          className="search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="search"
          aria-label="Search students by name, roll number, or email"
          placeholder="Search database by name, roll number, or email..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-selects">
        <select
          aria-label="Filter by department"
          value={departmentFilter}
          onChange={(e) => onDepartmentChange(e.target.value)}
        >
          <option value="ALL">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by academic year"
          value={yearFilter}
          onChange={(e) => onYearChange(e.target.value)}
        >
          <option value="ALL">All Years</option>
          {ACADEMIC_YEARS.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onResetFilters}>
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchFilterBar;
