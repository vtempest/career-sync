import { NavLink, Route, Routes } from "react-router";
import CareersPage from "./pages/CareersPage";
import AdminPage from "./pages/AdminPage";

export default function App() {
  return (
    <div className="demo-shell">
      <nav className="demo-nav">
        <div className="demo-brand">job-listings</div>
        <div className="demo-nav-links">
          <NavLink to="/" end>
            Careers
          </NavLink>
          <NavLink to="/admin">Admin</NavLink>
        </div>
      </nav>
      <main className="demo-main">
        <Routes>
          <Route path="/" element={<CareersPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  );
}
