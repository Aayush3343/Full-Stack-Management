function Header({ totalCount, averageCgpa, dbStatus }) {
  const isOnline = dbStatus === "connected";

  return (
    <header className="app-header">
      <div className="container header-inner">
        <div className="brand-block">
          <div className="brand-icon" aria-hidden="true">
            ET
          </div>
          <div>
            <h1>EduTrack Full Stack</h1>
            <p className="header-subtitle">React.js + Node.js + Express + MySQL</p>
          </div>
        </div>

        <div className="stats-strip" aria-label="System and student summary">
          <div className={`db-pill ${isOnline ? "online" : "offline"}`}>
            <span className="db-dot" aria-hidden="true" />
            <span>{isOnline ? "MySQL Connected" : "API / DB Offline"}</span>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Students</span>
            <strong className="stat-value">{totalCount}</strong>
          </div>
          <div className="stat-pill">
            <span className="stat-label">Avg CGPA</span>
            <strong className="stat-value">{averageCgpa}</strong>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
